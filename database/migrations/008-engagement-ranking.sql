alter table public.cafe_posts add column if not exists clicks integer not null default 0 check(clicks>=0), add column if not exists views integer not null default 0 check(views>=0);
create table if not exists public.cafe_engagement_events(post_id uuid not null references public.cafe_posts(id) on delete cascade,visitor uuid not null,day date not null,kind text not null check(kind in ('click','view')),primary key(post_id,visitor,day,kind));
alter table public.cafe_engagement_events enable row level security;
revoke all on public.cafe_engagement_events from public,anon,authenticated;
grant select,insert,delete on public.cafe_engagement_events to service_role;
create index if not exists cafe_engagement_events_day_idx on public.cafe_engagement_events(day);
create or replace function public.cafe_record_engagement(p_posts uuid[],p_visitor uuid,p_kind text) returns void language plpgsql security invoker set search_path='' as $$
begin
 if p_kind not in ('click','view') or cardinality(p_posts)>40 then raise exception 'Invalid engagement';end if;
 with added as (insert into public.cafe_engagement_events(post_id,visitor,day,kind)
 select distinct p.id,p_visitor,(now() at time zone 'America/Sao_Paulo')::date,p_kind from public.cafe_posts p where p.id=any(p_posts) and p.status='published' and p.published_at<=now() on conflict do nothing returning post_id)
 update public.cafe_posts p set clicks=p.clicks+case when p_kind='click' then 1 else 0 end, views=p.views+case when p_kind='view' then 1 else 0 end from added a where p.id=a.post_id;
end $$;
revoke all on function public.cafe_record_engagement(uuid[],uuid,text) from public,anon,authenticated;
grant execute on function public.cafe_record_engagement(uuid[],uuid,text) to service_role;
create or replace function public.cafe_prune_ephemeral() returns void language plpgsql security invoker set search_path='' as $$
begin
 delete from public.cafe_reads where day < (now() at time zone 'America/Sao_Paulo')::date - 7;
 delete from public.cafe_engagement_events where day < (now() at time zone 'America/Sao_Paulo')::date - 7;
 delete from public.cafe_rate_limits where window_at < now() - interval '2 days';
end $$;
create or replace function public.cafe_feed(p_mode text,p_topic text,p_query text,p_offset integer,p_limit integer) returns setof public.cafe_posts language sql stable security invoker set search_path='' as $$
 with ranked as (
 select p,row_number() over(order by p.published_at desc,p.id) as fresh_rank,
 greatest(0,extract(epoch from(now()-p.published_at))/86400) as age,
 (3*ln(1+p.likes)+5*ln(1+p.saves)+2*ln(1+p.clicks)+ln(1+p.reads)+0.5*ln(1+p.views))/power(1+greatest(0,extract(epoch from(now()-p.published_at))/86400),0.8) as engagement
 from public.cafe_posts p where p.status='published' and p.published_at<=now()
 and (p_topic='' or p.topic=p_topic)
 and (p_query='' or concat_ws(' ',p.title,p.summary,p.topic) ilike '%'||replace(replace(lower(p_query),'cloud','claude'),'#','')||'%')
 and (p_mode<>'trending' or (p.published_at>=now()-interval '7 days' and (p.likes+p.saves>=1 or p.clicks>=3 or p.reads>=3)))
 )
 select (p).* from ranked order by
 case when p_mode='feed' and fresh_rank<=2 then 0 else 1 end,
 case when p_mode='feed' and fresh_rank<=2 then fresh_rank else null end,
 case when p_mode='feed' then engagement+2/power(1+age,0.8) when p_mode='trending' then engagement else null end desc nulls last,
 (p).published_at desc,(p).id
 offset greatest(p_offset,0) limit least(greatest(p_limit,1),40)
$$;
notify pgrst,'reload schema';