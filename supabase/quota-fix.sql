-- Fix get_ai_quota / consume_ai_quota when no row exists for today (NULL -> 0)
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
