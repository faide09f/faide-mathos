create table if not exists public.userprofile (
  id uuid primary key default gen_random_uuid(),
  user_email text not null unique,
  full_name text,
  role text default 'student',
  math_level text default 'beginner',
  learning_goal text default 'school',
  onboarding_complete boolean default false,
  mastery_points integer default 0,
  total_stars integer default 0,
  created_at timestamptz default now()
);

create table if not exists public.topicprogress (
  id uuid primary key default gen_random_uuid(),
  user_email text not null,
  topic_id text not null,
  topic_name text,
  category text,
  video_watched boolean default false,
  quiz_score integer default 0,
  quiz_total integer default 0,
  tasks_completed integer default 0,
  tasks_total integer default 0,
  stars_earned integer default 0,
  mastery_percent integer default 0,
  quiz_advice text,
  created_at timestamptz default now(),
  unique (user_email, topic_id)
);

create table if not exists public.classroom (
  id uuid primary key default gen_random_uuid(),
  teacher_email text not null,
  class_name text not null,
  class_code text not null unique,
  description text,
  student_emails text[] default '{}',
  created_at timestamptz default now()
);

create table if not exists public.assignment (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classroom(id) on delete cascade,
  teacher_email text not null,
  title text not null,
  topic_id text,
  topic_name text,
  description text,
  due_date date,
  questions jsonb default '[]'::jsonb,
  file_url text,
  file_name text,
  created_at timestamptz default now()
);

create table if not exists public.assignmentsubmission (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignment(id) on delete cascade,
  student_email text not null,
  answers jsonb default '[]'::jsonb,
  score integer default 0,
  total integer default 0,
  submitted boolean default false,
  teacher_feedback text,
  teacher_stars integer default 0,
  created_at timestamptz default now(),
  unique (assignment_id, student_email)
);

create table if not exists public.chatmessage (
  id uuid primary key default gen_random_uuid(),
  classroom_id uuid not null references public.classroom(id) on delete cascade,
  sender_email text not null,
  sender_name text,
  message text not null,
  created_at timestamptz default now()
);

create table if not exists public.homework (
  id uuid primary key default gen_random_uuid(),
  user_email text not null,
  title text not null,
  description text,
  topic_id text,
  topic_name text,
  category text,
  due_date date,
  status text default 'pending',
  created_at timestamptz default now()
);

create table if not exists public.lesson (
  id uuid primary key default gen_random_uuid(),
  teacher_email text not null,
  title text not null,
  content text,
  topic_id text,
  topic_name text,
  lesson_type text default 'written',
  file_url text,
  file_name text,
  created_at timestamptz default now()
);

create table if not exists public.leaderboard (
  id uuid primary key default gen_random_uuid(),
  user_email text not null unique,
  full_name text,
  total_stars integer default 0,
  mastery_points integer default 0,
  updated_at timestamptz default now()
);

create table if not exists public.questionbank (
  id uuid primary key default gen_random_uuid(),
  created_by_email text not null,
  created_by_role text default 'teacher',
  content_type text not null default 'topic_quiz',
  question text not null,
  options jsonb default '[]'::jsonb,
  correct_answer text not null,
  hint text,
  explanation text,
  topic_id text,
  topic_name text,
  difficulty text default 'medium',
  active_on date,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_topicprogress_user on public.topicprogress(user_email);
create index if not exists idx_assignment_classroom on public.assignment(classroom_id);
create index if not exists idx_submission_assignment on public.assignmentsubmission(assignment_id);
create index if not exists idx_chatmessage_classroom_created on public.chatmessage(classroom_id, created_at);
create index if not exists idx_homework_user on public.homework(user_email);
create index if not exists idx_questionbank_type_active on public.questionbank(content_type, is_active, active_on);
create index if not exists idx_questionbank_topic on public.questionbank(topic_id);

alter table public.userprofile enable row level security;
alter table public.topicprogress enable row level security;
alter table public.classroom enable row level security;
alter table public.assignment enable row level security;
alter table public.assignmentsubmission enable row level security;
alter table public.chatmessage enable row level security;
alter table public.homework enable row level security;
alter table public.lesson enable row level security;
alter table public.leaderboard enable row level security;
alter table public.questionbank enable row level security;

create or replace function public.is_content_manager()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.userprofile p
    where p.user_email = auth.email()
      and p.role in ('admin', 'teacher')
  );
$$;

drop policy if exists "userprofile select own" on public.userprofile;
create policy "userprofile select own" on public.userprofile for select to authenticated using (user_email = auth.email());
drop policy if exists "userprofile update own" on public.userprofile;
create policy "userprofile update own" on public.userprofile for update to authenticated using (user_email = auth.email());
drop policy if exists "userprofile insert own" on public.userprofile;
create policy "userprofile insert own" on public.userprofile for insert to authenticated with check (user_email = auth.email());

drop policy if exists "topicprogress own all" on public.topicprogress;
create policy "topicprogress own all" on public.topicprogress for all to authenticated using (user_email = auth.email()) with check (user_email = auth.email());

drop policy if exists "classroom teacher all student read" on public.classroom;
create policy "classroom teacher all student read" on public.classroom for all to authenticated
using (teacher_email = auth.email() or auth.email() = any(student_emails))
with check (teacher_email = auth.email());

drop policy if exists "assignment teacher all class members read" on public.assignment;
create policy "assignment teacher all class members read" on public.assignment for all to authenticated
using (
  teacher_email = auth.email() or
  exists (
    select 1 from public.classroom c
    where c.id = classroom_id and auth.email() = any(c.student_emails)
  )
)
with check (teacher_email = auth.email());

drop policy if exists "submission owner write class teacher read" on public.assignmentsubmission;
create policy "submission owner write class teacher read" on public.assignmentsubmission for all to authenticated
using (
  student_email = auth.email() or
  exists (
    select 1
    from public.assignment a
    join public.classroom c on c.id = a.classroom_id
    where a.id = assignment_id and c.teacher_email = auth.email()
  )
)
with check (student_email = auth.email());

drop policy if exists "chat class members all" on public.chatmessage;
create policy "chat class members all" on public.chatmessage for all to authenticated
using (
  exists (
    select 1 from public.classroom c
    where c.id = classroom_id and (c.teacher_email = auth.email() or auth.email() = any(c.student_emails))
  )
)
with check (
  sender_email = auth.email() and
  exists (
    select 1 from public.classroom c
    where c.id = classroom_id and (c.teacher_email = auth.email() or auth.email() = any(c.student_emails))
  )
);

drop policy if exists "homework own all" on public.homework;
create policy "homework own all" on public.homework for all to authenticated using (user_email = auth.email()) with check (user_email = auth.email());

drop policy if exists "lesson teacher all student read" on public.lesson;
create policy "lesson teacher all student read" on public.lesson for select to authenticated using (true);
create policy "lesson teacher insert" on public.lesson for insert to authenticated with check (teacher_email = auth.email());
create policy "lesson teacher update" on public.lesson for update to authenticated using (teacher_email = auth.email());
create policy "lesson teacher delete" on public.lesson for delete to authenticated using (teacher_email = auth.email());

drop policy if exists "leaderboard read all" on public.leaderboard;
create policy "leaderboard read all" on public.leaderboard for select to authenticated using (true);
drop policy if exists "leaderboard own upsert" on public.leaderboard;
create policy "leaderboard own upsert" on public.leaderboard for all to authenticated using (user_email = auth.email()) with check (user_email = auth.email());

drop policy if exists "questionbank active read all" on public.questionbank;
create policy "questionbank active read all" on public.questionbank for select to authenticated
using (is_active = true or public.is_content_manager());
drop policy if exists "questionbank manager insert" on public.questionbank;
create policy "questionbank manager insert" on public.questionbank for insert to authenticated
with check (public.is_content_manager() and created_by_email = auth.email());
drop policy if exists "questionbank manager update" on public.questionbank;
create policy "questionbank manager update" on public.questionbank for update to authenticated
using (public.is_content_manager())
with check (public.is_content_manager());
drop policy if exists "questionbank manager delete" on public.questionbank;
create policy "questionbank manager delete" on public.questionbank for delete to authenticated
using (public.is_content_manager());
