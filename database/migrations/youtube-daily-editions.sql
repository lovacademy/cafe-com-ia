
create table if not exists public.cafe_youtube_editions (
 edition_date date primary key, state text not null check(state in ('uploading','uploaded','scheduled')),
 video_id text unique check(video_id is null or video_id ~ '^[A-Za-z0-9_-]{11}$'),
 updated_at timestamptz not null default now()
);
alter table public.cafe_youtube_editions enable row level security;
revoke all on public.cafe_youtube_editions from public,anon,authenticated;
grant select,insert,update on public.cafe_youtube_editions to service_role;
create or replace function public.cafe_youtube_upload_claim(p_day date) returns jsonb language plpgsql set search_path='' as $$
declare r public.cafe_youtube_editions%rowtype; inserted boolean;
begin
 if p_day is distinct from ((now() at time zone 'America/Sao_Paulo')::date-1) then raise exception 'Invalid edition date';end if;
 insert into public.cafe_youtube_editions(edition_date,state) values(p_day,'uploading') on conflict do nothing returning * into r;
 inserted:=found;
 if not inserted then select * into r from public.cafe_youtube_editions where edition_date=p_day;end if;
 return to_jsonb(r)||jsonb_build_object('claimed',inserted);
end $$;
revoke all on function public.cafe_youtube_upload_claim(date) from public,anon,authenticated;
grant execute on function public.cafe_youtube_upload_claim(date) to service_role;
