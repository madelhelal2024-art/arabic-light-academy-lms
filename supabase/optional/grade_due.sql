-- Optional. Install only in an isolated database with pg_cron already enabled.
-- Run as the owner of the LMS tables.
select cron.schedule('studio-grade-due','* * * * *','select public.finish_due_attempts()');
