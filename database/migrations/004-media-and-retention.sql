-- Dedicated Café com IA project. No media bytes stored in Postgres.
begin;
alter table public.cafe_posts add column if not exists youtube_id text check(youtube_id is null or youtube_id ~ '^[A-Za-z0-9_-]{11}$');
alter table public.cafe_posts add column if not exists video_url text check(video_url is null or video_url like 'https://%');
alter table public.cafe_posts add constraint cafe_posts_one_video check(youtube_id is null or video_url is null);
create index if not exists cafe_reads_day_idx on public.cafe_reads(day);
create index if not exists cafe_rate_window_idx on public.cafe_rate_limits(window_at);
-- Preserve cumulative post counters. Keep seven days of dedupe and two days of rate buckets.
create or replace function public.cafe_prune_ephemeral() returns void language plpgsql security invoker set search_path='' as $$
begin
 delete from public.cafe_reads where day < (now() at time zone 'America/Sao_Paulo')::date - 7;
 delete from public.cafe_rate_limits where window_at < now() - interval '2 days';
end $$;
revoke all on function public.cafe_prune_ephemeral() from public,anon,authenticated;
grant execute on function public.cafe_prune_ephemeral() to service_role;
notify pgrst,'reload schema';
commit;
