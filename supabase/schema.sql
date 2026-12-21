-- ============================================================================
-- Taiyari — Free Exam-Prep Platform Database Schema (Supabase Postgres)
-- One-paste setup: run this file in Supabase SQL Editor, then run seed.sql.
-- ============================================================================

create extension if not exists pgcrypto;

-- ----------------------------------------------------------------------------
-- 1. PROFILES & ROLE PROTECTION
-- ----------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  role text not null default 'student' check (role in ('student', 'admin')),
  tracks text[] not null default array['government']::text[],
  target_exams text[] not null default '{}'::text[],
  preferred_lang text not null default 'en' check (preferred_lang in ('en', 'hi')),
  exam_date date,
  daily_hours numeric(4,1) not null default 2 check (daily_hours >= 0.5 and daily_hours <= 16),
  daily_goal int not null default 30 check (daily_goal >= 5 and daily_goal <= 500),
  onboarding_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Security-definer helper for RLS admin checks
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- Auto-create profile when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent non-admin users from escalating their own role.
-- Test proof (run as student role):
--   update public.profiles set role = 'admin' where id = auth.uid();
--   -> ERROR: Only administrators can change user roles.
create or replace function public.prevent_role_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    -- Allow service_role / postgres SQL editor (auth.uid() is null) or existing admins
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'Only administrators can change user roles.';
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_change on public.profiles;
create trigger trg_prevent_role_change
  before update on public.profiles
  for each row execute function public.prevent_role_change();

-- ----------------------------------------------------------------------------
-- 2. CURRICULUM: EXAMS, SUBJECTS, TOPICS
-- ----------------------------------------------------------------------------
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  track text not null check (track in ('government', 'private')),
  slug text not null unique,
  name jsonb not null, -- {"en": "...", "hi": "..."}
  description jsonb not null default '{}'::jsonb,
  pattern jsonb not null default '{}'::jsonb, -- {questions, marks, minutes, negative_marking, sections[]}
  active boolean not null default true,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid references public.exams (id) on delete set null,
  track text not null check (track in ('government', 'private', 'shared')),
  slug text not null unique,
  name jsonb not null,
  description jsonb not null default '{}'::jsonb,
  weight numeric(5,2) not null default 1,
  position int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete cascade,
  slug text not null,
  name jsonb not null,
  position int not null default 0,
  created_at timestamptz not null default now(),
  unique (subject_id, slug)
);

-- ----------------------------------------------------------------------------
-- 3. QUESTIONS & HIDDEN ANSWERS
-- ----------------------------------------------------------------------------
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete restrict,
  topic_id uuid references public.topics (id) on delete set null,
  exam_id uuid references public.exams (id) on delete set null,
  -- 'code_practice' is reserved as a v2 extension point (no code execution in v1)
  type text not null check (type in ('mcq', 'fill_blank', 'subjective', 'code_practice')),
  body jsonb not null, -- {"en": "...", "hi": "..."}
  options jsonb not null default '[]'::jsonb, -- [{"id":"a","text":{"en":"...","hi":"..."}}]
  code_snippet text,
  language text,
  difficulty smallint not null default 1 check (difficulty between 1 and 3),
  year int,
  shift text,
  marks numeric(6,2) not null default 2,
  negative_marks numeric(6,2) not null default 0.5,
  source text not null default '',
  source_url text,
  licence text not null default '',
  ai_generated boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'needs_review', 'published', 'unpublished')),
  tags text[] not null default '{}'::text[],
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- STRICTLY NO STUDENT SELECT POLICY on question_answers!
create table if not exists public.question_answers (
  question_id uuid primary key references public.questions (id) on delete cascade,
  correct jsonb, -- e.g. {"option_id": "a"} for MCQ
  accepted text[] not null default '{}'::text[], -- for fill_blank
  explanation jsonb not null default '{}'::jsonb, -- {"en": "...", "hi": "..."}
  model_answer jsonb not null default '{}'::jsonb -- for subjective
);

-- ----------------------------------------------------------------------------
-- 4. TESTS & ATTEMPTS
-- ----------------------------------------------------------------------------
create table if not exists public.tests (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('mock', 'sectional', 'virtual', 'pyq', 'daily_quiz')),
  exam_id uuid references public.exams (id) on delete set null,
  title jsonb not null,
  description jsonb not null default '{}'::jsonb,
  duration_min int not null default 60 check (duration_min >= 1 and duration_min <= 360),
  negative_marking numeric(6,2) not null default 0.5,
  sections jsonb not null default '[]'::jsonb, -- [{"name":{"en":"...","hi":"..."},"duration_min":null}]
  year int,
  shift text,
  source text not null default '',
  licence text not null default '',
  status text not null default 'draft' check (status in ('draft', 'needs_review', 'published', 'unpublished')),
  created_at timestamptz not null default now()
);

create table if not exists public.test_questions (
  test_id uuid not null references public.tests (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete restrict,
  section text not null default 'General',
  position int not null default 0,
  primary key (test_id, question_id)
);

create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  test_id uuid references public.tests (id) on delete set null,
  mode text not null check (mode in ('practice', 'mock', 'virtual', 'revision')),
  started_at timestamptz not null default now(),
  deadline_at timestamptz,
  submitted_at timestamptz,
  score numeric(8,2) not null default 0,
  max_score numeric(8,2) not null default 0,
  correct int not null default 0,
  incorrect int not null default 0,
  unattempted int not null default 0,
  time_spent_sec int not null default 0,
  state jsonb not null default '{}'::jsonb, -- question_ids order, last_index, etc.
  created_at timestamptz not null default now()
);

create table if not exists public.attempt_answers (
  attempt_id uuid not null references public.attempts (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  response jsonb, -- {"option_id":"a"} or {"text":"..."}
  is_correct boolean,
  time_spent_sec int not null default 0,
  marked_for_review boolean not null default false,
  answered_at timestamptz,
  primary key (attempt_id, question_id)
);

-- ----------------------------------------------------------------------------
-- 5. LIBRARY, CURRENT AFFAIRS, JOB UPDATES
-- ----------------------------------------------------------------------------
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  subject_id uuid not null references public.subjects (id) on delete restrict,
  topic_id uuid references public.topics (id) on delete set null,
  kind text not null check (kind in ('ebook', 'note', 'link')),
  title jsonb not null,
  body_md jsonb not null default '{}'::jsonb,
  external_url text,
  source text not null default '',
  licence text not null default '',
  attribution text not null default '',
  status text not null default 'draft' check (status in ('draft', 'needs_review', 'published', 'unpublished')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.material_reads (
  user_id uuid not null references auth.users (id) on delete cascade,
  material_id uuid not null references public.materials (id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (user_id, material_id)
);

create table if not exists public.current_affairs (
  id uuid primary key default gen_random_uuid(),
  date date not null default current_date,
  title jsonb not null,
  summary_md jsonb not null default '{}'::jsonb,
  category text not null default 'general',
  source text not null default '',
  licence text not null default '',
  source_url text,
  status text not null default 'draft' check (status in ('draft', 'needs_review', 'published', 'unpublished')),
  created_at timestamptz not null default now()
);

create table if not exists public.job_updates (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null,
  org text not null,
  type text not null check (type in ('vacancy', 'admit_card', 'result', 'notification')),
  last_date date,
  link_url text not null,
  source text not null default '',
  licence text not null default '',
  status text not null default 'draft' check (status in ('draft', 'needs_review', 'published', 'unpublished')),
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 6. STUDENT STUDY DATA: BOOKMARKS, NOTES, REVISION, ACTIVITY, PLANNER
-- ----------------------------------------------------------------------------
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id uuid references public.questions (id) on delete cascade,
  material_id uuid references public.materials (id) on delete cascade,
  created_at timestamptz not null default now(),
  check ((question_id is not null) <> (material_id is not null))
);

create unique index if not exists idx_bookmarks_user_question
  on public.bookmarks (user_id, question_id) where question_id is not null;
create unique index if not exists idx_bookmarks_user_material
  on public.bookmarks (user_id, material_id) where material_id is not null;

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  entity_type text not null check (entity_type in ('question', 'material')),
  entity_id uuid not null,
  body text not null default '',
  updated_at timestamptz not null default now(),
  unique (user_id, entity_type, entity_id)
);

create table if not exists public.revision_cards (
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id uuid not null references public.questions (id) on delete cascade,
  box smallint not null default 1 check (box between 1 and 5),
  next_review_at timestamptz not null default (now() + interval '1 day'),
  last_reviewed_at timestamptz,
  primary key (user_id, question_id)
);

create table if not exists public.daily_activity (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  questions_answered int not null default 0,
  minutes int not null default 0,
  typing_best_wpm int,
  primary key (user_id, day)
);

create table if not exists public.plan_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  subject_id uuid references public.subjects (id) on delete set null,
  topic_id uuid references public.topics (id) on delete set null,
  label text not null,
  minutes int not null default 30,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. AI QUOTA, CACHE, THREADS, REPORTS, AUDIT
-- ----------------------------------------------------------------------------
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null default current_date,
  count int not null default 0,
  primary key (user_id, day)
);

create table if not exists public.ai_cache (
  key text not null,
  lang text not null check (lang in ('en', 'hi')),
  answer_md text not null,
  created_at timestamptz not null default now(),
  primary key (key, lang)
);

create table if not exists public.ai_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default 'Study chat',
  question_id uuid references public.questions (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.ai_threads (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content_md text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  entity_type text not null check (entity_type in ('question', 'material', 'current_affairs', 'job_update')),
  entity_id uuid not null,
  reason text not null default 'other',
  message text not null default '',
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);

create table if not exists public.admin_audit (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references auth.users (id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 8. INDEXES
-- ----------------------------------------------------------------------------
create index if not exists idx_subjects_track on public.subjects (track);
create index if not exists idx_topics_subject on public.topics (subject_id);
create index if not exists idx_questions_filter on public.questions (subject_id, topic_id, exam_id, status);
create index if not exists idx_questions_year on public.questions (year, status);
create index if not exists idx_questions_source on public.questions (source);
create index if not exists idx_questions_status_created on public.questions (status, created_at desc);
create index if not exists idx_tests_kind_status on public.tests (kind, status);
create index if not exists idx_attempts_user_created on public.attempts (user_id, created_at desc);
create index if not exists idx_attempt_answers_question on public.attempt_answers (question_id);
create index if not exists idx_materials_subject_status on public.materials (subject_id, status);
create index if not exists idx_ca_date_status on public.current_affairs (date desc, status);
create index if not exists idx_jobs_status_date on public.job_updates (status, last_date);
create index if not exists idx_revision_user_due on public.revision_cards (user_id, next_review_at);
create index if not exists idx_plan_tasks_user_date on public.plan_tasks (user_id, date);
create index if not exists idx_ai_usage_day on public.ai_usage (day);
create index if not exists idx_reports_status on public.content_reports (status, created_at desc);
create index if not exists idx_audit_at on public.admin_audit (at desc);

-- ----------------------------------------------------------------------------
-- 9. ROW LEVEL SECURITY (mandatory on every table)
-- ----------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.exams enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.questions enable row level security;
alter table public.question_answers enable row level security;
alter table public.tests enable row level security;
alter table public.test_questions enable row level security;
alter table public.attempts enable row level security;
alter table public.attempt_answers enable row level security;
alter table public.materials enable row level security;
alter table public.material_reads enable row level security;
alter table public.current_affairs enable row level security;
alter table public.job_updates enable row level security;
alter table public.bookmarks enable row level security;
alter table public.notes enable row level security;
alter table public.revision_cards enable row level security;
alter table public.daily_activity enable row level security;
alter table public.plan_tasks enable row level security;
alter table public.ai_usage enable row level security;
alter table public.ai_cache enable row level security;
alter table public.ai_threads enable row level security;
alter table public.ai_messages enable row level security;
alter table public.content_reports enable row level security;
alter table public.admin_audit enable row level security;

-- profiles
create policy "profiles_select_own_or_admin" on public.profiles
  for select using (id = auth.uid() or public.is_admin());
create policy "profiles_update_own_or_admin" on public.profiles
  for update using (id = auth.uid() or public.is_admin())
  with check (id = auth.uid() or public.is_admin());

-- exams, subjects, topics (readable by authenticated/anon for health check; admin write)
create policy "exams_read_active_or_admin" on public.exams
  for select using (active = true or public.is_admin());
create policy "exams_admin_all" on public.exams
  for all using (public.is_admin()) with check (public.is_admin());

create policy "subjects_read_all" on public.subjects
  for select using (true);
create policy "subjects_admin_all" on public.subjects
  for all using (public.is_admin()) with check (public.is_admin());

create policy "topics_read_all" on public.topics
  for select using (true);
create policy "topics_admin_all" on public.topics
  for all using (public.is_admin()) with check (public.is_admin());

-- questions (students read published only)
create policy "questions_read_published_or_admin" on public.questions
  for select using (status = 'published' or public.is_admin());
create policy "questions_admin_all" on public.questions
  for all using (public.is_admin()) with check (public.is_admin());

-- question_answers (ADMIN ONLY — students NEVER read directly)
create policy "question_answers_admin_all" on public.question_answers
  for all using (public.is_admin()) with check (public.is_admin());

-- tests & test_questions
create policy "tests_read_published_or_admin" on public.tests
  for select using (status = 'published' or public.is_admin());
create policy "tests_admin_all" on public.tests
  for all using (public.is_admin()) with check (public.is_admin());

create policy "test_questions_read_published_or_admin" on public.test_questions
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.tests t
      where t.id = test_questions.test_id and t.status = 'published'
    )
  );
create policy "test_questions_admin_all" on public.test_questions
  for all using (public.is_admin()) with check (public.is_admin());

-- attempts & attempt_answers (own rows; inserts/scoring done via RPCs)
create policy "attempts_select_own_or_admin" on public.attempts
  for select using (user_id = auth.uid() or public.is_admin());
create policy "attempts_admin_all" on public.attempts
  for all using (public.is_admin()) with check (public.is_admin());

create policy "attempt_answers_select_own_or_admin" on public.attempt_answers
  for select using (
    public.is_admin()
    or exists (
      select 1 from public.attempts a
      where a.id = attempt_answers.attempt_id and a.user_id = auth.uid()
    )
  );
create policy "attempt_answers_admin_all" on public.attempt_answers
  for all using (public.is_admin()) with check (public.is_admin());

-- materials & material_reads
create policy "materials_read_published_or_admin" on public.materials
  for select using (status = 'published' or public.is_admin());
create policy "materials_admin_all" on public.materials
  for all using (public.is_admin()) with check (public.is_admin());

create policy "material_reads_own" on public.material_reads
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- current_affairs & job_updates
create policy "ca_read_published_or_admin" on public.current_affairs
  for select using (status = 'published' or public.is_admin());
create policy "ca_admin_all" on public.current_affairs
  for all using (public.is_admin()) with check (public.is_admin());

create policy "jobs_read_published_or_admin" on public.job_updates
  for select using (status = 'published' or public.is_admin());
create policy "jobs_admin_all" on public.job_updates
  for all using (public.is_admin()) with check (public.is_admin());

-- bookmarks, notes, revision_cards, daily_activity, plan_tasks
create policy "bookmarks_own" on public.bookmarks
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "notes_own" on public.notes
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "revision_cards_own" on public.revision_cards
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "daily_activity_own_select" on public.daily_activity
  for select using (user_id = auth.uid() or public.is_admin());
create policy "daily_activity_own_write" on public.daily_activity
  for insert with check (user_id = auth.uid());
create policy "daily_activity_own_update" on public.daily_activity
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "plan_tasks_own" on public.plan_tasks
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ai_usage (students can read own; writes only via RPC/service role)
create policy "ai_usage_select_own_or_admin" on public.ai_usage
  for select using (user_id = auth.uid() or public.is_admin());

-- ai_cache (admin only; accessed server-side via security-definer/service role)
create policy "ai_cache_admin_all" on public.ai_cache
  for all using (public.is_admin()) with check (public.is_admin());

-- ai_threads & ai_messages
create policy "ai_threads_own" on public.ai_threads
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "ai_messages_own" on public.ai_messages
  for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- content_reports
create policy "reports_insert_own" on public.content_reports
  for insert with check (user_id = auth.uid());
create policy "reports_select_own_or_admin" on public.content_reports
  for select using (user_id = auth.uid() or public.is_admin());
create policy "reports_admin_update" on public.content_reports
  for update using (public.is_admin()) with check (public.is_admin());

-- admin_audit
create policy "audit_admin_all" on public.admin_audit
  for all using (public.is_admin()) with check (public.is_admin());

-- ----------------------------------------------------------------------------
-- 10. HELPER FUNCTIONS & SECURITY-DEFINER RPCs
-- ----------------------------------------------------------------------------

-- Fill-in-the-blank normalization (case-insensitive, trimmed, collapsed spaces)
create or replace function public.normalize_blank(input text)
returns text
language sql
immutable
as $$
  select lower(regexp_replace(btrim(coalesce(input, '')), '\s+', ' ', 'g'));
$$;

-- Evaluate a single question answer server-side
create or replace function public.eval_question_response(
  p_question_id uuid,
  p_response jsonb
)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_type text;
  v_correct jsonb;
  v_accepted text[];
  v_given text;
  v_expected text;
begin
  select q.type, qa.correct, qa.accepted
    into v_type, v_correct, v_accepted
  from public.questions q
  join public.question_answers qa on qa.question_id = q.id
  where q.id = p_question_id;

  if not found or p_response is null then
    return null;
  end if;

  if v_type = 'mcq' then
    v_given := lower(btrim(coalesce(p_response ->> 'option_id', '')));
    v_expected := lower(btrim(coalesce(v_correct ->> 'option_id', '')));
    if v_given = '' then
      return null;
    end if;
    return v_given = v_expected;
  elsif v_type = 'fill_blank' then
    v_given := public.normalize_blank(p_response ->> 'text');
    if v_given = '' then
      return null;
    end if;
    return exists (
      select 1
      from unnest(coalesce(v_accepted, array[]::text[])) as acc
      where public.normalize_blank(acc) = v_given
    );
  end if;

  return null;
end;
$$;

-- Update Leitner revision card for a student
create or replace function public.update_revision_card(
  p_user_id uuid,
  p_question_id uuid,
  p_is_correct boolean
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_box smallint;
  v_next_box smallint;
  v_days int;
begin
  select box into v_box
  from public.revision_cards
  where user_id = p_user_id and question_id = p_question_id;

  if not found then
    if p_is_correct is false then
      insert into public.revision_cards (user_id, question_id, box, next_review_at, last_reviewed_at)
      values (p_user_id, p_question_id, 1, now() + interval '1 day', now());
    end if;
    return;
  end if;

  if p_is_correct is true then
    v_next_box := least(5, v_box + 1);
  else
    v_next_box := 1;
  end if;

  v_days := case v_next_box
    when 1 then 1
    when 2 then 3
    when 3 then 7
    when 4 then 14
    else 30
  end;

  update public.revision_cards
  set box = v_next_box,
      next_review_at = now() + make_interval(days => v_days),
      last_reviewed_at = now()
  where user_id = p_user_id and question_id = p_question_id;
end;
$$;

-- RPC: start_attempt
create or replace function public.start_attempt(
  p_test_id uuid default null,
  p_mode text default 'mock',
  p_question_ids uuid[] default null,
  p_duration_min int default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_attempt_id uuid;
  v_duration int := coalesce(p_duration_min, 60);
  v_deadline timestamptz := null;
  v_qids uuid[];
  v_max_score numeric(8,2) := 0;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if p_mode not in ('practice', 'mock', 'virtual', 'revision') then
    raise exception 'Invalid attempt mode';
  end if;

  if p_test_id is not null then
    select duration_min into v_duration
    from public.tests
    where id = p_test_id and status = 'published';

    if not found then
      raise exception 'Test not found or not published';
    end if;

    select array_agg(tq.question_id order by tq.section, tq.position)
      into v_qids
    from public.test_questions tq
    join public.questions q on q.id = tq.question_id
    where tq.test_id = p_test_id and q.status = 'published';
  else
    select array_agg(q.id)
      into v_qids
    from public.questions q
    where q.id = any(coalesce(p_question_ids, array[]::uuid[]))
      and q.status = 'published';
  end if;

  if v_qids is null or array_length(v_qids, 1) is null then
    raise exception 'No published questions available for this attempt';
  end if;

  select coalesce(sum(marks), 0) into v_max_score
  from public.questions
  where id = any(v_qids);

  if p_mode in ('mock', 'virtual') then
    v_deadline := now() + make_interval(mins => greatest(1, v_duration));
  end if;

  insert into public.attempts (user_id, test_id, mode, deadline_at, max_score, state)
  values (
    v_uid,
    p_test_id,
    p_mode,
    v_deadline,
    v_max_score,
    jsonb_build_object('question_ids', to_jsonb(v_qids))
  )
  returning id into v_attempt_id;

  -- Pre-seed attempt_answers rows for clean palette tracking
  if p_test_id is not null then
    insert into public.attempt_answers (attempt_id, question_id)
    select v_attempt_id, unnest(v_qids)
    on conflict do nothing;
  end if;

  return v_attempt_id;
end;
$$;

-- RPC: get_attempt_questions (NEVER returns correct answers or explanations before submit)
create or replace function public.get_attempt_questions(p_attempt_id uuid)
returns table (
  id uuid,
  subject_id uuid,
  topic_id uuid,
  type text,
  body jsonb,
  options jsonb,
  code_snippet text,
  language text,
  difficulty smallint,
  marks numeric,
  negative_marks numeric,
  source text,
  licence text,
  section text,
  "position" int,
  saved_response jsonb,
  marked_for_review boolean,
  time_spent_sec int
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_test_id uuid;
  v_owner uuid;
  v_qids uuid[];
begin
  select user_id, test_id,
         array(select jsonb_array_elements_text(coalesce(state -> 'question_ids', '[]'::jsonb))::uuid)
    into v_owner, v_test_id, v_qids
  from public.attempts
  where attempts.id = p_attempt_id;

  if v_owner is null or (v_owner <> v_uid and not public.is_admin()) then
    raise exception 'Attempt not found';
  end if;

  if v_test_id is not null then
    return query
    select
      q.id, q.subject_id, q.topic_id, q.type, q.body, q.options,
      q.code_snippet, q.language, q.difficulty, q.marks, q.negative_marks,
      q.source, q.licence,
      tq.section, tq.position,
      aa.response, coalesce(aa.marked_for_review, false), coalesce(aa.time_spent_sec, 0)
    from public.test_questions tq
    join public.questions q on q.id = tq.question_id
    left join public.attempt_answers aa
      on aa.attempt_id = p_attempt_id and aa.question_id = q.id
    where tq.test_id = v_test_id
    order by tq.section, tq.position;
  else
    return query
    select
      q.id, q.subject_id, q.topic_id, q.type, q.body, q.options,
      q.code_snippet, q.language, q.difficulty, q.marks, q.negative_marks,
      q.source, q.licence,
      'General'::text as section,
      coalesce(ord.idx, 0)::int as position,
      aa.response, coalesce(aa.marked_for_review, false), coalesce(aa.time_spent_sec, 0)
    from unnest(coalesce(v_qids, array[]::uuid[])) with ordinality as ord(qid, idx)
    join public.questions q on q.id = ord.qid
    left join public.attempt_answers aa
      on aa.attempt_id = p_attempt_id and aa.question_id = q.id
    order by ord.idx;
  end if;
end;
$$;

-- RPC: save_answer
create or replace function public.save_answer(
  p_attempt_id uuid,
  p_question_id uuid,
  p_response jsonb,
  p_marked boolean default false,
  p_time_spent int default 0
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_owner uuid;
  v_submitted timestamptz;
  v_deadline timestamptz;
begin
  select user_id, submitted_at, deadline_at
    into v_owner, v_submitted, v_deadline
  from public.attempts
  where id = p_attempt_id;

  if v_owner is null or v_owner <> v_uid then
    raise exception 'Attempt not found';
  end if;

  if v_submitted is not null then
    raise exception 'Attempt already submitted';
  end if;

  -- Allow small 15-second grace window for network lag
  if v_deadline is not null and now() > (v_deadline + interval '15 seconds') then
    perform public.submit_attempt(p_attempt_id);
    return;
  end if;

  insert into public.attempt_answers (
    attempt_id, question_id, response, marked_for_review, time_spent_sec, answered_at
  )
  values (
    p_attempt_id, p_question_id, p_response, coalesce(p_marked, false), greatest(0, coalesce(p_time_spent, 0)),
    case when p_response is not null then now() else null end
  )
  on conflict (attempt_id, question_id) do update
    set response = excluded.response,
        marked_for_review = excluded.marked_for_review,
        time_spent_sec = greatest(public.attempt_answers.time_spent_sec, excluded.time_spent_sec),
        answered_at = case when excluded.response is not null then now() else public.attempt_answers.answered_at end;
end;
$$;

-- RPC: submit_attempt (server-authoritative scoring)
create or replace function public.submit_attempt(p_attempt_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_att public.attempts%rowtype;
  v_q record;
  v_is_correct boolean;
  v_score numeric(8,2) := 0;
  v_correct int := 0;
  v_incorrect int := 0;
  v_unattempted int := 0;
  v_total_time int := 0;
  v_neg numeric(6,2);
begin
  select * into v_att
  from public.attempts
  where id = p_attempt_id
  for update;

  if not found or (v_att.user_id <> v_uid and not public.is_admin()) then
    raise exception 'Attempt not found';
  end if;

  if v_att.submitted_at is not null then
    return jsonb_build_object(
      'attempt_id', v_att.id,
      'score', v_att.score,
      'max_score', v_att.max_score,
      'correct', v_att.correct,
      'incorrect', v_att.incorrect,
      'unattempted', v_att.unattempted,
      'time_spent_sec', v_att.time_spent_sec,
      'already_submitted', true
    );
  end if;

  -- Score every question in the attempt
  for v_q in
    select
      q.id as question_id,
      q.marks,
      coalesce(t.negative_marking, q.negative_marks) as neg_marks,
      aa.response,
      coalesce(aa.time_spent_sec, 0) as tsec
    from (
      select distinct qid from (
        select tq.question_id as qid
        from public.test_questions tq
        where tq.test_id = v_att.test_id
        union
        select jsonb_array_elements_text(coalesce(v_att.state -> 'question_ids', '[]'::jsonb))::uuid as qid
      ) s
    ) ids
    join public.questions q on q.id = ids.qid
    left join public.tests t on t.id = v_att.test_id
    left join public.attempt_answers aa on aa.attempt_id = v_att.id and aa.question_id = q.id
  loop
    v_total_time := v_total_time + v_q.tsec;
    v_neg := greatest(0, coalesce(v_q.neg_marks, 0));

    if v_q.response is null
       or (coalesce(v_q.response ->> 'option_id', '') = '' and coalesce(v_q.response ->> 'text', '') = '') then
      v_unattempted := v_unattempted + 1;
    else
      v_is_correct := public.eval_question_response(v_q.question_id, v_q.response);
      if v_is_correct is true then
        v_correct := v_correct + 1;
        v_score := v_score + v_q.marks;
      elsif v_is_correct is false then
        v_incorrect := v_incorrect + 1;
        v_score := v_score - v_neg;
      else
        v_unattempted := v_unattempted + 1;
      end if;

      insert into public.attempt_answers (attempt_id, question_id, response, is_correct, time_spent_sec, answered_at)
      values (v_att.id, v_q.question_id, v_q.response, v_is_correct, v_q.tsec, now())
      on conflict (attempt_id, question_id) do update
        set is_correct = excluded.is_correct;

      if v_is_correct is not null then
        perform public.update_revision_card(v_att.user_id, v_q.question_id, v_is_correct);
      end if;
    end if;
  end loop;

  update public.attempts
  set submitted_at = now(),
      score = v_score,
      correct = v_correct,
      incorrect = v_incorrect,
      unattempted = v_unattempted,
      time_spent_sec = greatest(v_total_time, extract(epoch from (now() - v_att.started_at))::int)
  where id = v_att.id;

  insert into public.daily_activity (user_id, day, questions_answered, minutes)
  values (
    v_att.user_id,
    current_date,
    v_correct + v_incorrect,
    greatest(1, round(greatest(v_total_time, 60) / 60.0)::int)
  )
  on conflict (user_id, day) do update
    set questions_answered = public.daily_activity.questions_answered + excluded.questions_answered,
        minutes = public.daily_activity.minutes + excluded.minutes;

  return jsonb_build_object(
    'attempt_id', v_att.id,
    'score', v_score,
    'max_score', v_att.max_score,
    'correct', v_correct,
    'incorrect', v_incorrect,
    'unattempted', v_unattempted,
    'time_spent_sec', v_total_time
  );
end;
$$;

-- RPC: check_answer (practice & revision instant feedback + logs activity & Leitner)
create or replace function public.check_answer(
  p_question_id uuid,
  p_response jsonb,
  p_mode text default 'practice'
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_is_correct boolean;
  v_ans public.question_answers%rowtype;
  v_attempt_id uuid;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select * into v_ans
  from public.question_answers
  where question_id = p_question_id;

  if not found then
    raise exception 'Solution not found';
  end if;

  v_is_correct := public.eval_question_response(p_question_id, p_response);

  -- Log into a lightweight daily practice attempt for analytics accuracy tracking
  select id into v_attempt_id
  from public.attempts
  where user_id = v_uid
    and test_id is null
    and mode = case when p_mode = 'revision' then 'revision' else 'practice' end
    and started_at::date = current_date
  order by started_at desc
  limit 1;

  if v_attempt_id is null then
    insert into public.attempts (user_id, mode, submitted_at)
    values (v_uid, case when p_mode = 'revision' then 'revision' else 'practice' end, now())
    returning id into v_attempt_id;
  end if;

  insert into public.attempt_answers (attempt_id, question_id, response, is_correct, answered_at)
  values (v_attempt_id, p_question_id, p_response, v_is_correct, now())
  on conflict (attempt_id, question_id) do update
    set response = excluded.response,
        is_correct = excluded.is_correct,
        answered_at = now();

  if v_is_correct is not null then
    perform public.update_revision_card(v_uid, p_question_id, v_is_correct);

    insert into public.daily_activity (user_id, day, questions_answered, minutes)
    values (v_uid, current_date, 1, 1)
    on conflict (user_id, day) do update
      set questions_answered = public.daily_activity.questions_answered + 1;
  end if;

  return jsonb_build_object(
    'question_id', p_question_id,
    'is_correct', v_is_correct,
    'correct', v_ans.correct,
    'accepted', to_jsonb(v_ans.accepted),
    'explanation', v_ans.explanation,
    'model_answer', v_ans.model_answer
  );
end;
$$;

-- RPC: get_solution (only when user has attempted it or is admin)
create or replace function public.get_solution(p_question_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_attempted boolean;
  v_ans public.question_answers%rowtype;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  if not public.is_admin() then
    select exists (
      select 1
      from public.attempt_answers aa
      join public.attempts a on a.id = aa.attempt_id
      where a.user_id = v_uid
        and aa.question_id = p_question_id
        and a.submitted_at is not null
    ) into v_attempted;

    if not v_attempted then
      raise exception 'Submit your answer first to view the solution';
    end if;
  end if;

  select * into v_ans
  from public.question_answers
  where question_id = p_question_id;

  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'question_id', p_question_id,
    'correct', v_ans.correct,
    'accepted', to_jsonb(v_ans.accepted),
    'explanation', v_ans.explanation,
    'model_answer', v_ans.model_answer
  );
end;
$$;

-- RPC: get_ai_quota & consume_ai_quota (atomic daily limits)
create or replace function public.get_ai_quota(
  p_user_limit int default 15,
  p_global_limit int default 200
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_user_used int := 0;
  v_global_used int := 0;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  select coalesce(max(count), 0) into v_user_used
  from public.ai_usage
  where user_id = v_uid and day = current_date;

  select coalesce(sum(count), 0) into v_global_used
  from public.ai_usage
  where day = current_date;

  return jsonb_build_object(
    'user_used', v_user_used,
    'user_limit', p_user_limit,
    'global_used', v_global_used,
    'global_limit', p_global_limit,
    'remaining', greatest(0, least(p_user_limit - v_user_used, p_global_limit - v_global_used))
  );
end;
$$;

create or replace function public.consume_ai_quota(
  p_user_limit int default 15,
  p_global_limit int default 200
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_user_used int := 0;
  v_global_used int := 0;
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  -- Advisory lock per day to keep global quota race-free
  perform pg_advisory_xact_lock(hashtext('ai_quota_' || current_date::text));

  select coalesce(sum(count), 0) into v_global_used
  from public.ai_usage
  where day = current_date;

  select coalesce(max(count), 0) into v_user_used
  from public.ai_usage
  where user_id = v_uid and day = current_date;

  if v_global_used >= p_global_limit or v_user_used >= p_user_limit then
    return jsonb_build_object(
      'allowed', false,
      'reason', case when v_global_used >= p_global_limit then 'global_limit' else 'user_limit' end,
      'user_used', v_user_used,
      'global_used', v_global_used,
      'remaining', 0
    );
  end if;

  insert into public.ai_usage (user_id, day, count)
  values (v_uid, current_date, 1)
  on conflict (user_id, day) do update
    set count = public.ai_usage.count + 1
  returning count into v_user_used;

  v_global_used := v_global_used + 1;

  return jsonb_build_object(
    'allowed', true,
    'user_used', v_user_used,
    'global_used', v_global_used,
    'remaining', greatest(0, least(p_user_limit - v_user_used, p_global_limit - v_global_used))
  );
end;
$$;

-- RPC: get_db_size_bytes (admin only)
create or replace function public.get_db_size_bytes()
returns bigint
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;
  return pg_database_size(current_database());
end;
$$;

-- RPC: get_admin_overview (admin only)
create or replace function public.get_admin_overview()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_result jsonb;
begin
  if not public.is_admin() then
    raise exception 'Admin access required';
  end if;

  select jsonb_build_object(
    'questions_by_status', (
      select coalesce(jsonb_object_agg(status, cnt), '{}'::jsonb)
      from (select status, count(*)::int as cnt from public.questions group by status) s
    ),
    'tests_by_status', (
      select coalesce(jsonb_object_agg(status, cnt), '{}'::jsonb)
      from (select status, count(*)::int as cnt from public.tests group by status) s
    ),
    'materials_by_status', (
      select coalesce(jsonb_object_agg(status, cnt), '{}'::jsonb)
      from (select status, count(*)::int as cnt from public.materials group by status) s
    ),
    'open_reports', (select count(*)::int from public.content_reports where status = 'open'),
    'total_users', (select count(*)::int from public.profiles),
    'active_users_7d', (select count(distinct user_id)::int from public.daily_activity where day >= current_date - 6),
    'ai_used_today', (select coalesce(sum(count), 0)::int from public.ai_usage where day = current_date),
    'db_size_bytes', pg_database_size(current_database())
  ) into v_result;

  return v_result;
end;
$$;

-- RPC: get_student_analytics (for authenticated user)
create or replace function public.get_student_analytics()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    raise exception 'Authentication required';
  end if;

  return jsonb_build_object(
    'by_subject', coalesce((
      select jsonb_agg(row_to_json(x))
      from (
        select
          s.id as subject_id,
          s.name as subject_name,
          count(*)::int as attempted,
          count(*) filter (where aa.is_correct is true)::int as correct,
          round((count(*) filter (where aa.is_correct is true))::numeric * 100 / greatest(count(*), 1), 1) as accuracy,
          round(avg(aa.time_spent_sec)::numeric, 1) as avg_time_sec
        from public.attempt_answers aa
        join public.attempts a on a.id = aa.attempt_id
        join public.questions q on q.id = aa.question_id
        join public.subjects s on s.id = q.subject_id
        where a.user_id = v_uid
          and a.submitted_at is not null
          and aa.is_correct is not null
        group by s.id, s.name
        order by accuracy asc
      ) x
    ), '[]'::jsonb),
    'by_topic', coalesce((
      select jsonb_agg(row_to_json(x))
      from (
        select
          t.id as topic_id,
          t.name as topic_name,
          s.name as subject_name,
          count(*)::int as attempted,
          count(*) filter (where aa.is_correct is true)::int as correct,
          round((count(*) filter (where aa.is_correct is true))::numeric * 100 / greatest(count(*), 1), 1) as accuracy
        from public.attempt_answers aa
        join public.attempts a on a.id = aa.attempt_id
        join public.questions q on q.id = aa.question_id
        join public.topics t on t.id = q.topic_id
        join public.subjects s on s.id = q.subject_id
        where a.user_id = v_uid
          and a.submitted_at is not null
          and aa.is_correct is not null
        group by t.id, t.name, s.name
        order by accuracy asc, attempted desc
      ) x
    ), '[]'::jsonb),
    'activity_30d', coalesce((
      select jsonb_agg(row_to_json(x))
      from (
        select day, questions_answered, minutes, typing_best_wpm
        from public.daily_activity
        where user_id = v_uid and day >= current_date - 29
        order by day asc
      ) x
    ), '[]'::jsonb),
    'score_trend', coalesce((
      select jsonb_agg(row_to_json(x))
      from (
        select
          a.id,
          a.mode,
          a.submitted_at,
          a.score,
          a.max_score,
          a.correct,
          a.incorrect,
          round((a.correct::numeric * 100) / greatest(a.correct + a.incorrect, 1), 1) as accuracy
        from public.attempts a
        where a.user_id = v_uid
          and a.test_id is not null
          and a.submitted_at is not null
        order by a.submitted_at asc
        limit 20
      ) x
    ), '[]'::jsonb)
  );
end;
$$;

-- Restrict execute permissions cleanly
revoke execute on function public.eval_question_response(uuid, jsonb) from public, anon, authenticated;
revoke execute on function public.update_revision_card(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.start_attempt(uuid, text, uuid[], int) to authenticated;
grant execute on function public.get_attempt_questions(uuid) to authenticated;
grant execute on function public.save_answer(uuid, uuid, jsonb, boolean, int) to authenticated;
grant execute on function public.submit_attempt(uuid) to authenticated;
grant execute on function public.check_answer(uuid, jsonb, text) to authenticated;
grant execute on function public.get_solution(uuid) to authenticated;
grant execute on function public.get_ai_quota(int, int) to authenticated;
grant execute on function public.consume_ai_quota(int, int) to authenticated;
grant execute on function public.get_db_size_bytes() to authenticated;
grant execute on function public.get_admin_overview() to authenticated;
grant execute on function public.get_student_analytics() to authenticated;

-- ----------------------------------------------------------------------------
-- 11. EXPLICIT SCHEMA & TABLE GRANTS (for newer Supabase strict defaults)
-- Row Level Security (RLS) still strictly enforces per-row access control.
-- ----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

grant select on public.exams, public.subjects, public.topics to anon;

grant select, insert, update, delete on
  public.profiles,
  public.exams,
  public.subjects,
  public.topics,
  public.questions,
  public.question_answers,
  public.tests,
  public.test_questions,
  public.attempts,
  public.attempt_answers,
  public.materials,
  public.material_reads,
  public.current_affairs,
  public.job_updates,
  public.bookmarks,
  public.notes,
  public.revision_cards,
  public.daily_activity,
  public.plan_tasks,
  public.ai_usage,
  public.ai_cache,
  public.ai_threads,
  public.ai_messages,
  public.content_reports,
  public.admin_audit
to authenticated;

grant usage, select on all sequences in schema public to authenticated;

revoke all on public.question_answers, public.profiles, public.attempts, public.attempt_answers, public.ai_usage, public.ai_cache, public.ai_threads, public.ai_messages, public.admin_audit, public.content_reports from anon;

