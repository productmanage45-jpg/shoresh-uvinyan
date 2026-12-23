-- Shows each boy's PIN to the admins and to his own teachers and tutors.
-- For a site that already has its accounts set up: run this ONCE in Supabase
-- (SQL Editor > New query > paste this whole file > Run). Safe to run again.
-- It removes nothing. The same lines are in supabase-accounts.sql, for a new
-- site; this short file is so that one does not have to be run again, which
-- would put people since removed from the staff list back on it as admins.

alter table public.shoresh_students add column if not exists pin_shown text;

create or replace function public.shoresh_set_pin(sid text, pin text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not shoresh_can_manage(sid) and not exists (
       select 1 from shoresh_student_tutors where student_id = sid and email = shoresh_me()) then
    raise exception 'Not your student.';
  end if;
  if pin is not null and pin !~ '^[0-9]{4}$' then raise exception 'A PIN is 4 digits.'; end if;
  update shoresh_students set
    pin_hash = case when pin is null then null else extensions.crypt(pin, extensions.gen_salt('bf')) end,
    pin_shown = pin,
    pin_fails = 0, pin_locked_until = null
  where id = sid;
end $$;

create or replace function public.shoresh_student_login(class_code text, sid text, pin text) returns json
language plpgsql security definer set search_path = public as $$
declare s shoresh_students; k text;
begin
  select st.* into s from shoresh_students st join shoresh_classes c on c.id = st.class_id
    where st.id = sid and (class_code is null or c.code = upper(trim(class_code)))
    for update of st;   -- one try at a time, so tries sent together still count
  if not found then return json_build_object('ok', false, 'why', 'nostudent'); end if;
  if s.pin_hash is null then return json_build_object('ok', false, 'why', 'nopin'); end if;
  if s.pin_locked_until > now() then
    return json_build_object('ok', false, 'why', 'locked',
      'minutes', ceil(extract(epoch from s.pin_locked_until - now()) / 60)::int);
  end if;
  if s.pin_hash <> extensions.crypt(coalesce(pin, ''), s.pin_hash) then
    if s.pin_fails + 1 >= 5 then
      update shoresh_students set pin_fails = 0, pin_locked_until = now() + interval '15 minutes' where id = s.id;
      return json_build_object('ok', false, 'why', 'locked', 'minutes', 15);
    end if;
    update shoresh_students set pin_fails = s.pin_fails + 1 where id = s.id;
    return json_build_object('ok', false, 'why', 'wrong', 'left', 5 - (s.pin_fails + 1));
  end if;
  update shoresh_students set pin_fails = 0, pin_locked_until = null, pin_shown = pin where id = s.id;
  k := encode(extensions.gen_random_bytes(24), 'hex');
  insert into shoresh_student_keys (key_hash, student_id)
    values (encode(extensions.digest(k, 'sha256'), 'hex'), s.id);
  return json_build_object('ok', true, 'key', k, 'student', s.id);
end $$;

create or replace function public.shoresh_stu_set_pin(k text, old_pin text, new_pin text) returns json
language plpgsql security definer set search_path = public as $$
declare s shoresh_students;
begin
  select * into s from shoresh_students where id = shoresh_key_student(k) for update;
  if not found then return json_build_object('ok', false, 'why', 'nostudent'); end if;
  if coalesce(new_pin, '') !~ '^[0-9]{4}$' then return json_build_object('ok', false, 'why', 'format'); end if;
  if s.pin_locked_until > now() then
    return json_build_object('ok', false, 'why', 'locked',
      'minutes', ceil(extract(epoch from s.pin_locked_until - now()) / 60)::int);
  end if;
  if s.pin_hash is not null and s.pin_hash <> extensions.crypt(coalesce(old_pin, ''), s.pin_hash) then
    if s.pin_fails + 1 >= 5 then
      update shoresh_students set pin_fails = 0, pin_locked_until = now() + interval '15 minutes' where id = s.id;
      return json_build_object('ok', false, 'why', 'locked', 'minutes', 15);
    end if;
    update shoresh_students set pin_fails = s.pin_fails + 1 where id = s.id;
    return json_build_object('ok', false, 'why', 'wrong', 'left', 5 - (s.pin_fails + 1));
  end if;
  update shoresh_students set pin_hash = extensions.crypt(new_pin, extensions.gen_salt('bf')),
    pin_shown = new_pin, pin_fails = 0, pin_locked_until = null where id = s.id;
  return json_build_object('ok', true);
end $$;

-- who may read it is decided by the "see students" rule already in place
grant select (id, name, class_id, has_pin, pin_shown, pin_locked_until, created_at) on public.shoresh_students to authenticated;
