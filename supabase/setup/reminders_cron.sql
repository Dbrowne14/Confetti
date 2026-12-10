-- Confetti: schedule the reminder worker (run once, after the web app with
-- POST /api/reminders/run is deployed). See docs/notifications.md →
-- "Setting it up".
--
-- Before running:
--   1. Database → Extensions: enable pg_cron and pg_net.
--   2. Replace PASTE_THE_SECRET_HERE with the same value as
--      REMINDERS_CRON_SECRET in Vercel (Production). Don't save this file
--      with the secret in it.
--
-- The secret is kept in Supabase Vault, not in the cron job's text.
-- Safe to re-run: it replaces the secret and the job.

-- Store (or replace) the shared secret.
select vault.create_secret('PASTE_THE_SECRET_HERE', 'reminders_cron_secret')
where not exists (select 1 from vault.secrets where name = 'reminders_cron_secret');

select vault.update_secret(
  (select id from vault.secrets where name = 'reminders_cron_secret'),
  'PASTE_THE_SECRET_HERE'
);

-- Every 15 minutes, call the worker. cron.schedule replaces a job of the
-- same name.
select cron.schedule(
  'confetti-reminders',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := 'https://confetti-rho-blue.vercel.app/api/reminders/run',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        select decrypted_secret from vault.decrypted_secrets
        where name = 'reminders_cron_secret'
      )
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
  $$
);

-- Check it's scheduled:
--   select jobname, schedule, active from cron.job;
-- See recent runs (status_code 200 = OK; the body shows counts):
--   select status_code, content, created
--   from net._http_response order by created desc limit 10;
-- Stop reminders:
--   select cron.unschedule('confetti-reminders');
