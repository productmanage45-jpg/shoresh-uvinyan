-- Adds principals: a principal sees and manages every boy in the grades an
-- admin gives him on the Staff page, and nobody else.
-- For a site that already has its accounts set up: run this ONCE in Supabase
-- (SQL Editor > New query > paste this whole file > Run). Safe to run again.
-- It removes nothing, and nobody is a principal until an admin says so.
-- The same lines are in supabase-accounts.sql, for a new site; that file should
-- not be run again on a live one, because it would put people since removed
-- from the staff list back on it as admins.

-- a principal is given whole grades: the first letter of a class name (א-ב is
-- in grade א). A new class in his grade is his by itself.
create table if not exists public.shoresh_principals (
  email text not null references public.shoresh_staff(email) on delete cascade on update cascade,
  grade text not null check (grade ~ '^[א-ת]$'),
  primary key (email, grade)
);

-- is this class in a grade the person asking is principal of?
create or replace function public.shoresh_heads(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from shoresh_classes c
    join shoresh_principals p on p.grade = substring(c.name from '^\s*([א-ת])\s*[-–]')
    where c.id = cid and p.email = shoresh_me());
$$;
grant execute on function public.shoresh_heads(uuid) to anon, authenticated;

-- the rules already there, with principals added
create or replace function public.shoresh_teaches(cid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select shoresh_is_admin() or shoresh_heads(cid) or exists (
    select 1 from shoresh_class_teachers where class_id = cid and email = shoresh_me());
$$;

create or replace function public.shoresh_can_see(sid text) returns boolean
language sql stable security definer set search_path = public as $$
  -- (a boy who is on no list - removed, or never added - is nobody's)
  select (shoresh_is_admin() and exists (select 1 from shoresh_students where id = sid))
    or exists (select 1 from shoresh_students s
               join shoresh_class_teachers ct on ct.class_id = s.class_id
               where s.id = sid and ct.email = shoresh_me())
    or exists (select 1 from shoresh_student_tutors t where t.student_id = sid and t.email = shoresh_me())
    or exists (select 1 from shoresh_students s where s.id = sid and shoresh_heads(s.class_id));
$$;

create or replace function public.shoresh_can_manage(sid text) returns boolean
language sql stable security definer set search_path = public as $$
  select (shoresh_is_admin() and exists (select 1 from shoresh_students where id = sid)) or exists (
    select 1 from shoresh_students s join shoresh_class_teachers ct on ct.class_id = s.class_id
    where s.id = sid and ct.email = shoresh_me())
    or exists (select 1 from shoresh_students s where s.id = sid and shoresh_heads(s.class_id));
$$;

-- every staff member sees who the principals are; only admins decide
alter table public.shoresh_principals enable row level security;
drop policy if exists "see principals" on public.shoresh_principals;
create policy "see principals" on public.shoresh_principals for select to authenticated using (public.shoresh_is_staff());
drop policy if exists "admin set principals" on public.shoresh_principals;
create policy "admin set principals" on public.shoresh_principals for insert to authenticated with check (public.shoresh_is_admin());
drop policy if exists "admin unset principals" on public.shoresh_principals;
create policy "admin unset principals" on public.shoresh_principals for delete to authenticated using (public.shoresh_is_admin());
revoke all on public.shoresh_principals from anon, authenticated;
grant select, insert, delete on public.shoresh_principals to authenticated;
