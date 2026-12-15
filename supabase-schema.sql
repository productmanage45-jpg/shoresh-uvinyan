-- Shoresh u'Binyan: database for the website.
-- Tables are prefixed shoresh_ so they can share a project with other apps.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

-- Who may sign in as a tutor/teacher (by Google account email).
create table if not exists public.shoresh_tutors (
  email text primary key,
  name text,
  added_at timestamptz not null default now()
);

-- Every saved document of the app: students' progress, class settings.
-- "path" is like "progress/t123abc"; "coll" is the part before the last slash.
create table if not exists public.shoresh_docs (
  path text primary key,
  coll text not null,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create index if not exists shoresh_docs_coll_idx on public.shoresh_docs (coll);

create or replace function public.shoresh_is_tutor()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.shoresh_tutors
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
grant execute on function public.shoresh_is_tutor() to anon, authenticated;

alter table public.shoresh_tutors enable row level security;
alter table public.shoresh_docs enable row level security;

drop policy if exists "tutors read docs" on public.shoresh_docs;
create policy "tutors read docs" on public.shoresh_docs for select to authenticated using (public.shoresh_is_tutor());
drop policy if exists "tutors write docs" on public.shoresh_docs;
create policy "tutors write docs" on public.shoresh_docs for insert to authenticated with check (public.shoresh_is_tutor());
drop policy if exists "tutors update docs" on public.shoresh_docs;
create policy "tutors update docs" on public.shoresh_docs for update to authenticated using (public.shoresh_is_tutor()) with check (public.shoresh_is_tutor());
drop policy if exists "tutors delete docs" on public.shoresh_docs;
create policy "tutors delete docs" on public.shoresh_docs for delete to authenticated using (public.shoresh_is_tutor());

drop policy if exists "tutors see tutors" on public.shoresh_tutors;
create policy "tutors see tutors" on public.shoresh_tutors for select to authenticated using (public.shoresh_is_tutor());
drop policy if exists "tutors add tutors" on public.shoresh_tutors;
create policy "tutors add tutors" on public.shoresh_tutors for insert to authenticated with check (public.shoresh_is_tutor());
drop policy if exists "tutors remove tutors" on public.shoresh_tutors;
create policy "tutors remove tutors" on public.shoresh_tutors for delete to authenticated using (public.shoresh_is_tutor());


-- Newer Supabase projects don't expose new tables automatically: give signed-in users
-- basic access (the row-level security rules above still decide who may do what).
grant select, insert, update, delete on public.shoresh_docs to authenticated;
grant select, insert, delete on public.shoresh_tutors to authenticated;

-- The first tutor has to be added here (later ones can be added in the app).
-- Replace the address with yours, then run this line:
-- insert into public.shoresh_tutors (email, name) values ('you@yourschool.com', 'Your name');
