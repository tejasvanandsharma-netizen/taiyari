-- ============================================================================
-- Taiyari — Supabase Table Grants (fix for newer Supabase projects with
-- strict default privileges on public schema)
-- Paste and Run this ONCE in Supabase SQL Editor.
-- Note: Row Level Security (RLS) still strictly enforces who can see/edit rows.
-- ============================================================================

grant usage on schema public to anon, authenticated, service_role;

-- Service role (server-only admin client)
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
grant execute on all functions in schema public to service_role;

-- Anonymous role: ONLY public catalog reads (health check + onboarding)
grant select on public.exams, public.subjects, public.topics to anon;

-- Authenticated role: RLS policies strictly restrict rows (published only for
-- content, own rows for student data, is_admin() for question_answers / ai_cache / admin_audit)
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

-- Explicitly block anonymous access to sensitive tables
revoke all on public.question_answers, public.profiles, public.attempts, public.attempt_answers, public.ai_usage, public.ai_cache, public.ai_threads, public.ai_messages, public.admin_audit, public.content_reports from anon;
