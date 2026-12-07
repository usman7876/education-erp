-- supabase/schema.sql
-- What it does: creates the 6 tables for the Education ERP.
-- How to use: in Supabase, open the SQL Editor, paste this file,
-- and press Run. Do this once. Money is in PKR only.
-- Tables: profiles, students, batches, attendance, invoices, progress_notes.

-- 1. profiles: one row per login (teacher or student).
--    A student profile links to their student row through students.user_id.
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('teacher', 'student')),
  full_name text not null,
  created_at timestamptz default now()
);

-- 2. students: one row per student in the academy.
create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles (id),
  batch_id uuid references batches (id),
  full_name text not null,
  country text,
  time_zone text,
  whatsapp text,
  parent_name text,
  parent_phone text,
  join_date date,
  status text not null default 'active' check (status in ('active', 'inactive')),
  monthly_fee_pkr integer not null default 0,
  created_at timestamptz default now()
);

-- 3. batches: one row per class (a group of students meeting weekly).
create table if not exists batches (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subject text,
  day text,
  start_time text, -- start time in Pakistan time, e.g. "18:00"
  meet_link text,
  teacher text,
  created_at timestamptz default now()
);

-- 4. attendance: one row per student, per class, per date.
create table if not exists attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students (id) on delete cascade,
  batch_id uuid references batches (id) on delete cascade,
  date date not null,
  status text not null check (status in ('present', 'absent', 'late')),
  created_at timestamptz default now(),
  unique (student_id, batch_id, date)
);

-- 5. invoices: one monthly fee bill per student. PKR only, bank transfer.
create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students (id) on delete cascade,
  batch_id uuid references batches (id),
  month text not null, -- e.g. "2026-12" (year-month)
  amount_pkr integer not null default 0,
  status text not null default 'unpaid' check (status in ('paid', 'unpaid')),
  paid_date date,
  bank_reference text,
  created_at timestamptz default now(),
  unique (student_id, month)
);

-- 6. progress_notes: one row per lesson note for a student.
create table if not exists progress_notes (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references students (id) on delete cascade,
  batch_id uuid references batches (id),
  date date not null,
  topic text,
  homework text,
  teacher_note text,
  created_at timestamptz default now()
);

-- Row Level Security (simple rules — review in Supabase before real use):
-- Turn RLS on for every table.
alter table profiles enable row level security;
alter table students enable row level security;
alter table batches enable row level security;
alter table attendance enable row level security;
alter table invoices enable row level security;
alter table progress_notes enable row level security;

-- Teacher (role = 'teacher') can see and change all rows.
-- Student (role = 'student') can see only rows linked to their own
-- student row (students.user_id = their login id).
-- NOTE: these policies are a simple starting point. They have NOT been
-- fully verified in a live Supabase project — test them with a real
-- teacher login and a real student login before trusting them.

-- Helper used by the policies below: read the role of the logged-in user.
create or replace function public.my_role() returns text
language sql stable security definer as $$
  select role from public.profiles where id = auth.uid();
$$;

-- profiles: a user sees their own profile; teacher sees all.
create policy "own profile or teacher" on profiles
  for all using (id = auth.uid() or public.my_role() = 'teacher');

-- students: teacher sees all; student sees only their own row.
create policy "teacher all students" on students
  for all using (public.my_role() = 'teacher');
create policy "student own row" on students
  for select using (user_id = auth.uid());

-- batches: teacher manages all; any logged-in user can read them
-- (students need the class title and Meet link for their own classes).
create policy "teacher all batches" on batches
  for all using (public.my_role() = 'teacher');
create policy "student read batches" on batches
  for select using (auth.uid() is not null);

-- attendance: teacher all; student reads only their own rows.
create policy "teacher all attendance" on attendance
  for all using (public.my_role() = 'teacher');
create policy "student own attendance" on attendance
  for select using (
    student_id in (select id from students where user_id = auth.uid())
  );

-- invoices: teacher all; student reads only their own rows.
create policy "teacher all invoices" on invoices
  for all using (public.my_role() = 'teacher');
create policy "student own invoices" on invoices
  for select using (
    student_id in (select id from students where user_id = auth.uid())
  );

-- progress_notes: teacher all; student reads only their own rows.
create policy "teacher all notes" on progress_notes
  for all using (public.my_role() = 'teacher');
create policy "student own notes" on progress_notes
  for select using (
    student_id in (select id from students where user_id = auth.uid())
  );
