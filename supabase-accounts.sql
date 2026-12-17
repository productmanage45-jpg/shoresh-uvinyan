-- Shoresh u'Binyan: accounts, classes and who may see which boy.
-- Run this ONCE in Supabase, after supabase-schema.sql:
--   SQL Editor > New query > paste this whole file > Run.
-- It is safe to run again; it only adds what is missing.
--
-- Who is who:
--   admin   - sees every boy, and is the only one who adds staff, makes
--             classes, and assigns teachers and tutors.
--   teacher - sees the boys in the classes he is assigned to.
--   tutor   - sees the boys assigned to him, whatever class they are in.
--   boy     - (step 2) signs in with his class code and a 4-digit PIN and
--             sees only his own work.
-- A person can be a teacher and a tutor at once: it is the assignments that
-- decide what he sees. "admin" is a tick on top of that.
--
-- What happens to what is there now:
--   - everyone on the old tutor list becomes staff AND admin (untick the ones
--     who should not be admins on the class page);
--   - every boy already saved goes into one class called "Class 1";
--   - the teacher's level sheet is split into one sheet per boy.
-- Nothing is deleted. The old shoresh_tutors table is left as it was.

create extension if not exists pgcrypto with schema extensions;

-- ---------- tables ----------
create table if not exists public.shoresh_staff (
  email text primary key check (email = lower(email)),
  name text,
  is_admin boolean not null default false,
  added_at timestamptz not null default now()
);

create table if not exists public.shoresh_classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.shoresh_class_teachers (
  class_id uuid not null references public.shoresh_classes(id) on delete cascade,
  email text not null references public.shoresh_staff(email) on delete cascade on update cascade,
  primary key (class_id, email)
);

create table if not exists public.shoresh_students (
  id text primary key,
  name text not null,
  class_id uuid references public.shoresh_classes(id) on delete set null,
  pin_hash text,
  has_pin boolean generated always as (pin_hash is not null) stored,
  pin_fails int not null default 0,
  pin_locked_until timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists shoresh_students_class_idx on public.shoresh_students (class_id);

create table if not exists public.shoresh_student_tutors (
  student_id text not null references public.shoresh_students(id) on delete cascade,
  email text not null references public.shoresh_staff(email) on delete cascade on update cascade,
  primary key (student_id, email)
);
create index if not exists shoresh_student_tutors_email_idx on public.shoresh_student_tutors (email);

-- step 2: a boy's own sign-in. One row per device he has signed in on.
create table if not exists public.shoresh_student_logins (
  uid uuid primary key,
  student_id text not null references public.shoresh_students(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ---------- who am I ----------
create or replace function public.shoresh_me() returns text
language sql stable as $$ select lower(coalesce(auth.jwt() ->> 'email', '')) $$;

create or replace function public.shoresh_is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from shoresh_staff where email = shoresh_me() and shoresh_me() <> '');
$$;

create or replace function public.shoresh_is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from shoresh_staff where email = shoresh_me() and shoresh_me() <> '' and is_admin);
$$;

-- the app has always asked this to decide "may this person use the class
-- page"; it now means "is on the staff"
create or replace function public.shoresh_is_tutor() returns boolean
language sql stable security definer set search_path = public as $$ select shoresh_is_staff(); $$;

create or replace function public.shoresh_teaches(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select shoresh_is_admin() or exists (
    select 1 from shoresh_class_teachers where class_id = cid and email = shoresh_me());
$$;

-- THE rule: may the person asking see (and save) this boy?
create or replace function public.shoresh_can_see(sid text) returns boolean
language sql stable security definer set search_path = public as $$
  -- (a boy who is on no list - removed, or never added - is nobody's)
  select (shoresh_is_admin() and exists (select 1 from shoresh_students where id = sid))
    or exists (select 1 from shoresh_students s
               join shoresh_class_teachers ct on ct.class_id = s.class_id
               where s.id = sid and ct.email = shoresh_me())
    or exists (select 1 from shoresh_student_tutors t where t.student_id = sid and t.email = shoresh_me())
    or (auth.uid() is not null and exists (
          select 1 from shoresh_student_logins l where l.uid = auth.uid() and l.student_id = sid));
$$;

-- may he add, rename, re-PIN or remove this boy (teachers and admins, not tutors)
create or replace function public.shoresh_can_manage(sid text) returns boolean
language sql stable security definer set search_path = public as $$
  select (shoresh_is_admin() and exists (select 1 from shoresh_students where id = sid)) or exists (
    select 1 from shoresh_students s join shoresh_class_teachers ct on ct.class_id = s.class_id
    where s.id = sid and ct.email = shoresh_me());
$$;

-- what the app needs to know about the person signed in, in one call
create or replace function public.shoresh_whoami() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'email', nullif(shoresh_me(), ''),
    'staff', shoresh_is_staff(),
    'admin', shoresh_is_admin(),
    'student', (select student_id from shoresh_student_logins where uid = auth.uid()));
$$;

-- class codes: six letters and digits, none that are easy to mix up
create or replace function public.shoresh_new_code() returns text
language plpgsql volatile as $$
declare a text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text; i int;
begin
  loop
    c := '';
    for i in 1..6 loop c := c || substr(a, 1 + floor(random() * length(a))::int, 1); end loop;
    exit when not exists (select 1 from public.shoresh_classes where code = c);
  end loop;
  return c;
end $$;
alter table public.shoresh_classes alter column code set default public.shoresh_new_code();

grant execute on function public.shoresh_me(), public.shoresh_is_staff(), public.shoresh_is_admin(),
  public.shoresh_is_tutor(), public.shoresh_teaches(uuid), public.shoresh_can_see(text),
  public.shoresh_can_manage(text), public.shoresh_whoami() to anon, authenticated;

-- ---------- guards ----------
-- there must always be at least one admin, so nobody can lock everyone out
create or replace function public.shoresh_keep_an_admin() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from shoresh_staff where is_admin) then
    raise exception 'There must always be at least one admin.';
  end if;
  return null;
end $$;
drop trigger if exists shoresh_keep_an_admin on public.shoresh_staff;
create constraint trigger shoresh_keep_an_admin after update or delete on public.shoresh_staff
  for each row execute function public.shoresh_keep_an_admin();

-- a teacher may only put a boy into, or move him between, his own classes
-- (only for visitors to the website: the database owner, running a script
-- in the SQL editor, is not held to it)
create or replace function public.shoresh_student_class_check() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user in ('anon', 'authenticated')
     and (tg_op = 'INSERT' or new.class_id is distinct from old.class_id)
     and not shoresh_is_admin()
     and (new.class_id is null or not shoresh_teaches(new.class_id)) then
    raise exception 'You can only put a student into your own class.';
  end if;
  return new;
end $$;
drop trigger if exists shoresh_student_class_check on public.shoresh_students;
create trigger shoresh_student_class_check before insert or update on public.shoresh_students
  for each row execute function public.shoresh_student_class_check();

-- when a boy is removed, his saved work goes with him
create or replace function public.shoresh_student_gone() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from shoresh_docs where path in ('progress/' || old.id, 'levels/' || old.id);
  return old;
end $$;
drop trigger if exists shoresh_student_gone on public.shoresh_students;
create trigger shoresh_student_gone after delete on public.shoresh_students
  for each row execute function public.shoresh_student_gone();

-- his name lives in his saved work too; keep the list in step when it changes
create or replace function public.shoresh_name_sync() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.path like 'progress/%' and coalesce(new.data ->> 'name', '') <> '' then
    update shoresh_students set name = new.data ->> 'name'
      where id = split_part(new.path, '/', 2) and name is distinct from new.data ->> 'name';
  end if;
  return new;
end $$;
drop trigger if exists shoresh_name_sync on public.shoresh_docs;
create trigger shoresh_name_sync after insert or update on public.shoresh_docs
  for each row execute function public.shoresh_name_sync();

-- ---------- PINs (used from step 2; teachers set them from step 2 on) ----------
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
    pin_fails = 0, pin_locked_until = null
  where id = sid;
end $$;

-- the names in a class, for the boy to tap his own (needs the class code)
create or replace function public.shoresh_class_names(class_code text)
returns table (id text, name text)
language sql stable security definer set search_path = public as $$
  select s.id, s.name from shoresh_students s join shoresh_classes c on c.id = s.class_id
  where c.code = upper(trim(class_code)) order by s.name;
$$;

-- a boy signs in on this device. Five wrong PINs lock him for five minutes.
create or replace function public.shoresh_student_login(class_code text, sid text, pin text) returns json
language plpgsql security definer set search_path = public as $$
declare s shoresh_students;
begin
  if auth.uid() is null then return json_build_object('ok', false, 'why', 'nosession'); end if;
  select st.* into s from shoresh_students st join shoresh_classes c on c.id = st.class_id
    where st.id = sid and c.code = upper(trim(class_code));
  if not found then return json_build_object('ok', false, 'why', 'nostudent'); end if;
  if s.pin_hash is null then return json_build_object('ok', false, 'why', 'nopin'); end if;
  if s.pin_locked_until is not null and s.pin_locked_until > now() then
    return json_build_object('ok', false, 'why', 'locked');
  end if;
  if s.pin_hash <> extensions.crypt(coalesce(pin, ''), s.pin_hash) then
    update shoresh_students set
      pin_locked_until = case when pin_fails + 1 >= 5 then now() + interval '5 minutes' else null end,
      pin_fails = case when pin_fails + 1 >= 5 then 0 else pin_fails + 1 end
      where id = sid;
    return json_build_object('ok', false, 'why', 'wrong');
  end if;
  update shoresh_students set pin_fails = 0, pin_locked_until = null where id = sid;
  insert into shoresh_student_logins (uid, student_id) values (auth.uid(), sid)
    on conflict (uid) do update set student_id = excluded.student_id, created_at = now();
  return json_build_object('ok', true);
end $$;

create or replace function public.shoresh_student_logout() returns void
language sql security definer set search_path = public as $$
  delete from shoresh_student_logins where uid = auth.uid();
$$;

revoke execute on function public.shoresh_set_pin(text, text), public.shoresh_class_names(text),
  public.shoresh_student_login(text, text, text), public.shoresh_student_logout() from public;
grant execute on function public.shoresh_set_pin(text, text) to authenticated;
grant execute on function public.shoresh_class_names(text), public.shoresh_student_login(text, text, text),
  public.shoresh_student_logout() to anon, authenticated;

-- ---------- row-level security ----------
alter table public.shoresh_staff enable row level security;
alter table public.shoresh_classes enable row level security;
alter table public.shoresh_class_teachers enable row level security;
alter table public.shoresh_students enable row level security;
alter table public.shoresh_student_tutors enable row level security;
alter table public.shoresh_student_logins enable row level security;

-- staff: every staff member sees the list (to know who is who); admins change it
drop policy if exists "staff read" on public.shoresh_staff;
create policy "staff read" on public.shoresh_staff for select to authenticated using (public.shoresh_is_staff());
drop policy if exists "admin add staff" on public.shoresh_staff;
create policy "admin add staff" on public.shoresh_staff for insert to authenticated with check (public.shoresh_is_admin());
drop policy if exists "admin change staff" on public.shoresh_staff;
create policy "admin change staff" on public.shoresh_staff for update to authenticated using (public.shoresh_is_admin()) with check (public.shoresh_is_admin());
drop policy if exists "admin remove staff" on public.shoresh_staff;
create policy "admin remove staff" on public.shoresh_staff for delete to authenticated using (public.shoresh_is_admin());

-- classes: admins see all, a teacher his own, a tutor the classes his boys are in
drop policy if exists "see classes" on public.shoresh_classes;
create policy "see classes" on public.shoresh_classes for select to authenticated using (
  public.shoresh_teaches(id) or exists (
    select 1 from public.shoresh_students s join public.shoresh_student_tutors t on t.student_id = s.id
    where s.class_id = shoresh_classes.id and t.email = public.shoresh_me()));
drop policy if exists "admin add classes" on public.shoresh_classes;
create policy "admin add classes" on public.shoresh_classes for insert to authenticated with check (public.shoresh_is_admin());
drop policy if exists "admin change classes" on public.shoresh_classes;
create policy "admin change classes" on public.shoresh_classes for update to authenticated using (public.shoresh_is_admin()) with check (public.shoresh_is_admin());
drop policy if exists "admin remove classes" on public.shoresh_classes;
create policy "admin remove classes" on public.shoresh_classes for delete to authenticated using (public.shoresh_is_admin());

drop policy if exists "see class teachers" on public.shoresh_class_teachers;
create policy "see class teachers" on public.shoresh_class_teachers for select to authenticated using (public.shoresh_is_staff());
drop policy if exists "admin set class teachers" on public.shoresh_class_teachers;
create policy "admin set class teachers" on public.shoresh_class_teachers for insert to authenticated with check (public.shoresh_is_admin());
drop policy if exists "admin unset class teachers" on public.shoresh_class_teachers;
create policy "admin unset class teachers" on public.shoresh_class_teachers for delete to authenticated using (public.shoresh_is_admin());

-- students
drop policy if exists "see students" on public.shoresh_students;
create policy "see students" on public.shoresh_students for select to authenticated using (public.shoresh_can_see(id));
drop policy if exists "add students" on public.shoresh_students;
create policy "add students" on public.shoresh_students for insert to authenticated with check (
  public.shoresh_is_admin() or (class_id is not null and public.shoresh_teaches(class_id)));
drop policy if exists "change students" on public.shoresh_students;
create policy "change students" on public.shoresh_students for update to authenticated
  using (public.shoresh_can_manage(id)) with check (public.shoresh_is_admin() or (class_id is not null and public.shoresh_teaches(class_id)));
drop policy if exists "remove students" on public.shoresh_students;
create policy "remove students" on public.shoresh_students for delete to authenticated using (public.shoresh_can_manage(id));

drop policy if exists "see tutors of students" on public.shoresh_student_tutors;
create policy "see tutors of students" on public.shoresh_student_tutors for select to authenticated
  using (public.shoresh_is_staff() and public.shoresh_can_see(student_id));
drop policy if exists "admin set tutors" on public.shoresh_student_tutors;
create policy "admin set tutors" on public.shoresh_student_tutors for insert to authenticated with check (public.shoresh_is_admin());
drop policy if exists "admin unset tutors" on public.shoresh_student_tutors;
create policy "admin unset tutors" on public.shoresh_student_tutors for delete to authenticated using (public.shoresh_is_admin());
-- shoresh_student_logins: no policies, so it is reached only through the functions above

-- saved work: a boy's own documents follow the rule above; everything else
-- (class-wide settings) is for staff only
drop policy if exists "tutors read docs" on public.shoresh_docs;
drop policy if exists "tutors write docs" on public.shoresh_docs;
drop policy if exists "tutors update docs" on public.shoresh_docs;
drop policy if exists "tutors delete docs" on public.shoresh_docs;
create or replace function public.shoresh_doc_ok(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when p like 'progress/%' or p like 'levels/%' then shoresh_can_see(split_part(p, '/', 2))
    else shoresh_is_staff() end;
$$;
grant execute on function public.shoresh_doc_ok(text) to anon, authenticated;
drop policy if exists "read docs" on public.shoresh_docs;
create policy "read docs" on public.shoresh_docs for select to authenticated using (public.shoresh_doc_ok(path));
drop policy if exists "add docs" on public.shoresh_docs;
create policy "add docs" on public.shoresh_docs for insert to authenticated with check (public.shoresh_doc_ok(path));
drop policy if exists "change docs" on public.shoresh_docs;
create policy "change docs" on public.shoresh_docs for update to authenticated using (public.shoresh_doc_ok(path)) with check (public.shoresh_doc_ok(path));
-- a boy's own documents go only when the boy is removed (see shoresh_student_gone)
drop policy if exists "remove docs" on public.shoresh_docs;
create policy "remove docs" on public.shoresh_docs for delete to authenticated using (
  public.shoresh_is_staff() and public.shoresh_doc_ok(path));

grant select, insert, update, delete on public.shoresh_staff, public.shoresh_classes,
  public.shoresh_class_teachers, public.shoresh_student_tutors to authenticated;
grant select, insert, delete on public.shoresh_students to authenticated;
-- the PIN itself never leaves the database: only these columns can be read or changed
revoke all on public.shoresh_students, public.shoresh_student_logins from anon;
revoke all on public.shoresh_student_logins from authenticated;
revoke select, update on public.shoresh_students from authenticated;
grant select (id, name, class_id, has_pin, created_at) on public.shoresh_students to authenticated;
grant update (name, class_id) on public.shoresh_students to authenticated;

-- ---------- bring over what is there now ----------
do $$
declare c uuid; lv jsonb; k text;
begin
  insert into public.shoresh_staff (email, name, is_admin)
    select lower(email), name, true from public.shoresh_tutors
    on conflict (email) do nothing;

  if not exists (select 1 from public.shoresh_classes) then
    insert into public.shoresh_classes (name) values ('Class 1') returning id into c;
    insert into public.shoresh_students (id, name, class_id)
      select split_part(d.path, '/', 2), coalesce(nullif(d.data ->> 'name', ''), 'Student'), c
      from public.shoresh_docs d
      where d.coll = 'progress'
        and not exists (select 1 from public.shoresh_docs g
                        where g.path = 'gone/list' and g.data -> 'ids' ? split_part(d.path, '/', 2))
      on conflict (id) do nothing;
  end if;

  -- one level sheet per boy instead of one sheet with every boy on it
  select data into lv from public.shoresh_docs where path = 'class/levels';
  if lv is not null then
    for k in select jsonb_object_keys(lv) loop
      if exists (select 1 from public.shoresh_students where id = k) then
        insert into public.shoresh_docs (path, coll, data)
          values ('levels/' || k, 'levels', lv -> k)
          on conflict (path) do nothing;
      end if;
    end loop;
  end if;
end $$;

-- To make someone an admin by hand (for example if you are not on the list):
-- insert into public.shoresh_staff (email, name, is_admin) values ('you@yourschool.com', 'Your name', true)
--   on conflict (email) do update set is_admin = true;
