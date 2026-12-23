-- Skema Lengkap temanku.liah (Fase 1 + Fase 2 + RPC Streak Asia/Jakarta)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null,
  google_drive_folder_id text,
  daily_reminder_time time default '20:00:00',
  timezone text default 'Asia/Jakarta',
  current_streak int default 0,
  longest_streak int default 0,
  last_active_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.academic_stages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  level text not null check (level in ('S1', 'S2', 'S3')),
  institution text,
  major text,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  stage_id uuid not null references public.academic_stages(id) on delete cascade,
  title text not null,
  type text not null check (type in ('proposal', 'thesis', 'journal_article', 'conference_paper', 'dissertation')),
  status text not null default 'in_progress',
  target_date date,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.drafts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  content_json jsonb,
  content_text text,
  word_count int default 0,
  version_number int not null default 1,
  is_current boolean default true,
  drive_backup_file_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.supervision_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  session_date timestamptz not null default now(),
  advisor_name text,
  manual_notes text,
  audio_drive_file_id text,
  audio_duration_sec int,
  created_at timestamptz default now()
);

create table if not exists public.revision_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  session_id uuid references public.supervision_sessions(id) on delete set null,
  title text not null,
  description text,
  priority text default 'medium',
  status text default 'open',
  due_date date,
  created_at timestamptz default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  revision_id uuid references public.revision_items(id) on delete set null,
  title text not null,
  is_completed boolean default false,
  is_daily_target boolean default false,
  due_date date,
  created_at timestamptz default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  log_date date not null default current_date,
  words_written int default 0,
  tasks_completed int default 0,
  revisions_resolved int default 0,
  updated_at timestamptz default now(),
  unique (user_id, log_date)
);

create table if not exists public.references_library (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  authors jsonb default '[]'::jsonb,
  publication_year int,
  venue text,
  doi text,
  pdf_drive_file_id text,
  source_api text default 'manual',
  created_at timestamptz default now()
);

create table if not exists public.reference_highlights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  reference_id uuid not null references public.references_library(id) on delete cascade,
  page_number int,
  quoted_text text not null,
  user_note text,
  color_tag text default 'yellow',
  created_at timestamptz default now()
);

create table if not exists public.ai_suggestions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  suggestion_type text not null,
  suggested_content text,
  suggested_json jsonb,
  status text default 'pending',
  created_at timestamptz default now()
);

-- Aktifkan RLS untuk semua tabel multi-user
do $$
declare tbl text;
begin
  foreach tbl in array array[
    'academic_stages','projects','drafts','supervision_sessions','revision_items',
    'tasks','activity_logs','references_library','reference_highlights','ai_suggestions'
  ] loop
    execute format('alter table public.%I enable row level security;', tbl);
    execute format(
      'create policy "Users manage own %I" on public.%I for all using (auth.uid() = user_id) with check (auth.uid() = user_id);',
      tbl, tbl
    );
  end loop;
end $$;
