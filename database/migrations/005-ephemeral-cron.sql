-- Daily retention for technical deduplication/rate-limit rows only.
-- Never touch articles, registered readers, subscriber consent, reactions or delivery records.
begin;
create extension if not exists pg_cron;
select cron.schedule('cafe-prune-ephemeral','0 7 * * *',$$select public.cafe_prune_ephemeral();$$);
commit;
