-- Arabic Light Academy LMS — Supabase schema
-- Run in a NEW Supabase project: SQL Editor -> paste -> Run. Then run seed.sql.
create extension if not exists pgcrypto;

create table public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text, email text, role text not null default 'student'
    check (role in ('admin','instructor','student')),
  avatar_url text, phone text, bio text, specialization text,
  status text not null default 'active', created_at timestamptz default now());
create table public.categories(
  id uuid primary key default gen_random_uuid(), name_ar text not null,
  name_en text, slug text unique, sort int default 0);
create table public.courses(
  id uuid primary key default gen_random_uuid(),
  instructor_id uuid references public.profiles(id),
  category_id uuid references public.categories(id),
  title_ar text not null, title_en text, short_desc_ar text, short_desc_en text,
  description_ar text, description_en text, what_you_learn jsonb default '[]',
  requirements text, target_audience text, language text default 'ar',
  level text default 'beginner', price numeric default 0, old_price numeric,
  thumbnail_url text, promo_video_url text,
  status text not null default 'draft' check (status in ('draft','review','published','archived')),
  featured boolean default false, created_at timestamptz default now());
create table public.units(
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null, sort int default 0);
create table public.lessons(
  id uuid primary key default gen_random_uuid(),
  unit_id uuid not null references public.units(id) on delete cascade,
  title text not null, type text default 'video', video_url text,
  content text, duration_seconds int, free_preview boolean default false, sort int default 0);
create table public.quizzes(
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete cascade,
  title text not null, pass_score int default 60, status text default 'published');
create table public.question_banks(
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references public.profiles(id), title text not null);
create table public.questions(
  id uuid primary key default gen_random_uuid(),
  bank_id uuid references public.question_banks(id) on delete cascade,
  quiz_id uuid references public.quizzes(id) on delete cascade,
  question text not null, options jsonb not null, answer int not null,
  points int default 10, difficulty text default 'medium');
create table public.enrollments(
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  created_at timestamptz default now(), unique(student_id,course_id));
create table public.lesson_progress(
  student_id uuid references public.profiles(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete cascade,
  completed boolean default false, updated_at timestamptz default now(),
  primary key(student_id,lesson_id));
create table public.quiz_attempts(
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade,
  quiz_id uuid references public.quizzes(id) on delete cascade,
  score int, total int, created_at timestamptz default now());
create table public.assignments(
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses(id) on delete cascade,
  title text not null, description text, due_date date, points int default 20);
create table public.submissions(
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid references public.assignments(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  content text, file_url text, grade numeric, feedback text,
  status text default 'pending', created_at timestamptz default now());
create table public.books(
  id uuid primary key default gen_random_uuid(), title text not null,
  author text, category text, price numeric default 0, cover_url text, file_url text);
create table public.live_classes(
  id uuid primary key default gen_random_uuid(),
  instructor_id uuid references public.profiles(id),
  title text not null, starts_at timestamptz, meeting_url text, seats int default 30);
create table public.live_bookings(
  live_class_id uuid references public.live_classes(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  primary key(live_class_id,student_id));
create table public.certificates(
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade,
  course_id uuid references public.courses(id) on delete cascade,
  code text unique not null, issued_at timestamptz default now());
create table public.subscription_plans(
  id uuid primary key default gen_random_uuid(), name text not null,
  price numeric not null, period text default 'monthly', features jsonb default '[]',
  popular boolean default false);
create table public.subscriptions(
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles(id) on delete cascade,
  plan_id uuid references public.subscription_plans(id),
  status text default 'active', starts_at timestamptz default now(), ends_at timestamptz);
create table public.payments(
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id), item text, amount numeric,
  method text, status text default 'pending', created_at timestamptz default now());
create table public.coupons(
  id uuid primary key default gen_random_uuid(), code text unique not null,
  discount_percent int not null, uses int default 0, active boolean default true,
  expires_at timestamptz);
create table public.reviews(
  id uuid primary key default gen_random_uuid(),
  course_id uuid references public.courses(id) on delete cascade,
  student_id uuid references public.profiles(id) on delete cascade,
  stars int check (stars between 1 and 5), body text,
  approved boolean default false, created_at timestamptz default now());
create table public.announcements(
  id uuid primary key default gen_random_uuid(), title text not null,
  body text, created_at timestamptz default now());
create table public.messages(
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references public.profiles(id),
  receiver_id uuid references public.profiles(id),
  body text not null, read boolean default false, created_at timestamptz default now());
create table public.notifications(
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  title text not null, body text, read boolean default false,
  created_at timestamptz default now());
create table public.bundles(
  id uuid primary key default gen_random_uuid(), title text not null,
  description text, price numeric default 0, course_ids jsonb default '[]');
create table public.site_settings(
  key text primary key, value jsonb not null);

-- profile auto-create on signup (role from user metadata, default student)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles(id,full_name,email,role)
  values(new.id, coalesce(new.raw_user_meta_data->>'full_name',''),
         new.email, coalesce(new.raw_user_meta_data->>'role','student'))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid() $$;

-- RLS
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.courses enable row level security;
alter table public.units enable row level security;
alter table public.lessons enable row level security;
alter table public.quizzes enable row level security;
alter table public.questions enable row level security;
alter table public.enrollments enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.books enable row level security;
alter table public.live_classes enable row level security;
alter table public.certificates enable row level security;
alter table public.payments enable row level security;
alter table public.coupons enable row level security;
alter table public.reviews enable row level security;
alter table public.announcements enable row level security;
alter table public.messages enable row level security;
alter table public.notifications enable row level security;
alter table public.subscription_plans enable row level security;

create policy "public read categories" on public.categories for select using (true);
create policy "public read published courses" on public.courses for select
  using (status='published' or instructor_id=auth.uid() or public.my_role()='admin');
create policy "instructor manages own courses" on public.courses for all
  using (instructor_id=auth.uid() or public.my_role()='admin')
  with check (instructor_id=auth.uid() or public.my_role()='admin');
create policy "public read units" on public.units for select using (true);
create policy "public read lessons" on public.lessons for select using (true);
create policy "public read quizzes" on public.quizzes for select using (true);
create policy "staff manage questions" on public.questions for all
  using (public.my_role() in ('admin','instructor'))
  with check (public.my_role() in ('admin','instructor'));
create policy "read profiles" on public.profiles for select using (true);
create policy "update own profile" on public.profiles for update
  using (id=auth.uid() or public.my_role()='admin');
create policy "own enrollments" on public.enrollments for all
  using (student_id=auth.uid() or public.my_role() in ('admin','instructor'))
  with check (student_id=auth.uid() or public.my_role()='admin');
create policy "own progress" on public.lesson_progress for all
  using (student_id=auth.uid() or public.my_role() in ('admin','instructor'))
  with check (student_id=auth.uid());
create policy "public read books" on public.books for select using (true);
create policy "public read live" on public.live_classes for select using (true);
create policy "own certificates" on public.certificates for select
  using (student_id=auth.uid() or public.my_role() in ('admin','instructor'));
create policy "own payments" on public.payments for select
  using (user_id=auth.uid() or public.my_role()='admin');
create policy "admin payments" on public.payments for all
  using (public.my_role()='admin') with check (public.my_role()='admin');
create policy "public read coupons" on public.coupons for select using (active);
create policy "staff coupons" on public.coupons for all
  using (public.my_role() in ('admin','instructor'))
  with check (public.my_role() in ('admin','instructor'));
create policy "read approved reviews" on public.reviews for select
  using (approved or public.my_role()='admin');
create policy "write own review" on public.reviews for insert
  with check (student_id=auth.uid());
create policy "public announcements" on public.announcements for select using (true);
create policy "admin announcements" on public.announcements for all
  using (public.my_role()='admin') with check (public.my_role()='admin');
create policy "own messages" on public.messages for all
  using (sender_id=auth.uid() or receiver_id=auth.uid())
  with check (sender_id=auth.uid());
create policy "own notifications" on public.notifications for all
  using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "public plans" on public.subscription_plans for select using (true);
