-- Confetti: read-only schema inspection.
-- Run in the Supabase SQL Editor. It only reads catalog tables and changes nothing.
-- Returns one row per finding, grouped by section, so the whole result can be
-- copied in one go (use "Copy as CSV" or "Export" in the results panel).

with
tables as (
  select
    'table' as section,
    c.relname as object,
    format(
      'rls_enabled=%s rls_forced=%s',
      c.relrowsecurity,
      c.relforcerowsecurity
    ) as detail
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('r', 'p')
),
columns as (
  select
    'column' as section,
    table_name || '.' || column_name as object,
    format(
      'type=%s nullable=%s default=%s',
      data_type,
      is_nullable,
      coalesce(column_default, '-')
    ) as detail
  from information_schema.columns
  where table_schema = 'public'
),
constraints as (
  select
    'constraint' as section,
    conrelid::regclass::text || '.' || conname as object,
    pg_get_constraintdef(oid) as detail
  from pg_constraint
  where connamespace = 'public'::regnamespace
),
policies as (
  select
    'policy' as section,
    tablename || '.' || policyname as object,
    format(
      'cmd=%s roles=%s permissive=%s using=%s with_check=%s',
      cmd,
      roles,
      permissive,
      coalesce(qual, '-'),
      coalesce(with_check, '-')
    ) as detail
  from pg_policies
  where schemaname = 'public'
),
triggers as (
  select
    'trigger' as section,
    event_object_schema || '.' || event_object_table || '.' || trigger_name as object,
    format('%s %s: %s', action_timing, event_manipulation, action_statement) as detail
  from information_schema.triggers
  where event_object_schema in ('public', 'auth')
),
functions as (
  select
    'function' as section,
    n.nspname || '.' || p.proname as object,
    format(
      'security_definer=%s search_path=%s',
      p.prosecdef,
      coalesce(array_to_string(p.proconfig, ','), '-')
    ) as detail
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
),
grants as (
  select
    'grant' as section,
    table_name || ' -> ' || grantee as object,
    string_agg(privilege_type, ',' order by privilege_type) as detail
  from information_schema.role_table_grants
  where table_schema = 'public' and grantee in ('anon', 'authenticated')
  group by table_name, grantee
),
views as (
  select
    'view' as section,
    c.relname as object,
    coalesce(array_to_string(c.reloptions, ','), 'no options (security_invoker off)') as detail
  from pg_class c
  join pg_namespace n on n.oid = c.relnamespace
  where n.nspname = 'public' and c.relkind in ('v', 'm')
),
storage as (
  -- Users who own Storage objects can't be deleted until those objects go.
  select
    'storage' as section,
    'objects with an owner' as object,
    count(*)::text as detail
  from storage.objects
  where owner is not null
),
auth_users as (
  select
    'auth' as section,
    'users' as object,
    format(
      'total=%s unconfirmed=%s',
      count(*),
      count(*) filter (where email_confirmed_at is null)
    ) as detail
  from auth.users
)
select * from tables
union all select * from columns
union all select * from constraints
union all select * from policies
union all select * from triggers
union all select * from functions
union all select * from grants
union all select * from views
union all select * from storage
union all select * from auth_users
order by section, object;
