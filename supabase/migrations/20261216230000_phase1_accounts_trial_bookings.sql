-- Phase 1: real accounts (profiles) + trial lesson bookings.
-- Applied to the Supabase project via migration. Lives in the public schema,
-- alongside (and independent of) any other app's own schema.

create schema if not exists private;
revoke all on schema private from public;
-- Policies call private.is_admin(), so the API roles need usage on the schema.
-- The schema itself is NOT exposed through the Data API.
grant usage on schema private to anon, authenticated;

-- ---------------------------------------------------------------- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '' check (char_length(full_name) <= 120),
  email text,
  phone text check (phone is null or char_length(phone) <= 40),
  country text check (country is null or char_length(country) <= 80),
  timezone text check (timezone is null or char_length(timezone) <= 64),
  role text not null default 'student' check (role in ('admin','instructor','student')),
  status text not null default 'active' check (status in ('active','suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin' and status = 'active'
  );
$$;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

create or replace function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

create trigger profiles_touch before update on public.profiles
  for each row execute function private.touch_updated_at();

-- New sign-up -> profile. Role is ALWAYS 'student' here: user metadata is
-- user-controlled and must never decide authorization. Admins are promoted
-- from the SQL editor: update public.profiles set role='admin' where email='...';
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data->>'full_name', ''), 120),
    new.email,
    nullif(left(coalesce(new.raw_user_meta_data->>'phone', ''), 40), '')
  )
  on conflict (id) do nothing;
  return new;
end $$;
revoke all on function private.handle_new_user() from public;

create trigger on_auth_user_created_ala after insert on auth.users
  for each row execute function private.handle_new_user();

-- Grants: users can read their row and edit only their contact fields.
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, phone, country, timezone) on public.profiles to authenticated;

create policy "profiles: read own or admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- ---------------------------------------------------------- trial bookings
create table public.trial_bookings (
  id uuid primary key default gen_random_uuid(),
  -- Filled from the session; the column is not insertable by clients.
  user_id uuid default auth.uid() references auth.users(id) on delete set null,
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) <= 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone text not null check (char_length(phone) between 5 and 40),
  country text check (country is null or char_length(country) <= 80),
  timezone text check (timezone is null or char_length(timezone) <= 64),
  program text not null check (program in ('arabic','quran','tajweed','islamic')),
  learner text not null default 'self' check (learner in ('self','child')),
  learner_age int check (learner_age is null or learner_age between 3 and 99),
  level text check (level is null or level in ('beginner','intermediate','advanced','unknown')),
  preferred_times text check (preferred_times is null or char_length(preferred_times) <= 500),
  notes text check (notes is null or char_length(notes) <= 1000),
  source text check (source is null or char_length(source) <= 300),
  status text not null default 'new'
    check (status in ('new','contacted','scheduled','completed','cancelled','no_show')),
  scheduled_at timestamptz,
  admin_notes text check (admin_notes is null or char_length(admin_notes) <= 2000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index trial_bookings_user_id_idx on public.trial_bookings (user_id);
create index trial_bookings_created_at_idx on public.trial_bookings (created_at desc);
alter table public.trial_bookings enable row level security;

create trigger trial_bookings_touch before update on public.trial_bookings
  for each row execute function private.touch_updated_at();

-- Light abuse guard: at most 3 bookings per email per 24 hours.
create or replace function private.limit_trial_bookings() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from public.trial_bookings
      where lower(email) = lower(new.email)
        and created_at > now() - interval '24 hours') >= 3 then
    raise exception 'too_many_bookings' using errcode = 'P0001';
  end if;
  new.email := lower(trim(new.email));
  return new;
end $$;
revoke all on function private.limit_trial_bookings() from public;

create trigger trial_bookings_limit before insert on public.trial_bookings
  for each row execute function private.limit_trial_bookings();

-- Grants: anyone (signed in or not) can create a booking with the visitor
-- fields only; status/user_id/admin fields keep their defaults.
revoke all on public.trial_bookings from anon, authenticated;
grant insert (full_name, email, phone, country, timezone, program, learner,
              learner_age, level, preferred_times, notes, source)
  on public.trial_bookings to anon, authenticated;
grant select on public.trial_bookings to authenticated;
grant update (status, scheduled_at, admin_notes) on public.trial_bookings to authenticated;

create policy "trial_bookings: create" on public.trial_bookings
  for insert to anon, authenticated
  with check (user_id is not distinct from (select auth.uid()) and status = 'new');
create policy "trial_bookings: read own or admin" on public.trial_bookings
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));
create policy "trial_bookings: admin updates" on public.trial_bookings
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));
