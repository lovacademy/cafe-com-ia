-- Apply only to the dedicated Café com IA Supabase project after review.
begin;
create table public.cafe_posts (
 id uuid primary key default gen_random_uuid(),slug text unique not null check(slug~'^[a-z0-9]+(-[a-z0-9]+)*$'),title text not null check(char_length(title) between 1 and 180),summary text not null check(char_length(summary) between 1 and 600),
 paragraphs text[] not null check(cardinality(paragraphs) between 1 and 3),topic text not null check(topic in ('chatgpt','claude','lovable','codex','gemini','grok','desenvolvimento','automacao','ferramentas')),
 content_type text check(content_type in ('tip','update')),
 author text not null check(author in ('manual','automatic')),source_url text not null check(source_url like 'https://%'),source_name text not null,
 image_url text check(image_url is null or image_url like 'https://%'),image_alt text,source_event_key text unique,
 status text not null default 'published' check(status in ('draft','published','withdrawn')),published_at timestamptz not null default now(),updated_at timestamptz not null default now(),
 likes integer not null default 0 check(likes>=0),saves integer not null default 0 check(saves>=0),reads integer not null default 0 check(reads>=0),
 check(cardinality(paragraphs)>1 or image_url is null)
);
create index cafe_posts_latest on public.cafe_posts(published_at desc,id) where status='published';
create index cafe_posts_topic on public.cafe_posts(topic,published_at desc,id) where status='published';
create table public.cafe_reactions(user_id uuid references auth.users(id) on delete cascade,post_id uuid references public.cafe_posts(id) on delete cascade,kind text check(kind in ('like','save')),created_at timestamptz default now(),primary key(user_id,post_id,kind));
create index cafe_reactions_post on public.cafe_reactions(post_id,kind);
create table public.cafe_reads(post_id uuid references public.cafe_posts(id) on delete cascade,visitor uuid,day date,primary key(post_id,visitor,day));
create table public.cafe_subscribers(user_id uuid primary key references auth.users(id) on delete cascade,email text not null unique,active boolean not null default true,consented_at timestamptz not null default now(),unsubscribe_token uuid not null unique default gen_random_uuid());
create table public.cafe_contacts(id uuid primary key default gen_random_uuid(),name text not null,email text not null,subject text not null,message text not null,created_at timestamptz not null default now());
create table public.cafe_editions(edition_date date primary key,title text not null,items jsonb not null check(jsonb_typeof(items)='array' and jsonb_array_length(items) between 1 and 3),published_at timestamptz not null default now());
create table public.cafe_settings(id integer primary key check(id=1),enabled boolean not null default false,send_hour time not null default '07:00',sender_name text not null default 'Café com IA',sender_email text not null default '');
insert into public.cafe_settings(id) values(1);
create table public.cafe_delivery(edition_date date references public.cafe_editions(edition_date),user_id uuid references public.cafe_subscribers(user_id) on delete cascade,status text not null check(status in ('claimed','sent','failed')),updated_at timestamptz not null default now(),primary key(edition_date,user_id));
create table public.cafe_rate_limits(scope text,bucket text,window_at timestamptz,hits integer not null default 1,primary key(scope,bucket,window_at));
alter table public.cafe_posts enable row level security;
alter table public.cafe_reactions enable row level security;
alter table public.cafe_reads enable row level security;
alter table public.cafe_subscribers enable row level security;
alter table public.cafe_contacts enable row level security;
alter table public.cafe_editions enable row level security;
alter table public.cafe_settings enable row level security;
alter table public.cafe_delivery enable row level security;
alter table public.cafe_rate_limits enable row level security;
revoke all on public.cafe_posts,public.cafe_reactions,public.cafe_reads,public.cafe_subscribers,public.cafe_contacts,public.cafe_editions,public.cafe_settings,public.cafe_delivery,public.cafe_rate_limits from anon,authenticated;
grant select on public.cafe_posts,public.cafe_editions to anon,authenticated;
grant all on public.cafe_posts,public.cafe_reactions,public.cafe_reads,public.cafe_subscribers,public.cafe_contacts,public.cafe_editions,public.cafe_settings,public.cafe_delivery,public.cafe_rate_limits to service_role;
create policy cafe_public_posts on public.cafe_posts for select to anon,authenticated using(status='published' and published_at<=now());
create policy cafe_public_editions on public.cafe_editions for select to anon,authenticated using(published_at<=now());

-- Ranking is based on real signals, with time decay and two protected recent entries.
create function public.cafe_feed(p_mode text,p_topic text,p_query text,p_offset integer,p_limit integer)
returns setof public.cafe_posts language sql stable security invoker set search_path='' as $$
 with ranked as (
 select p, row_number() over(order by p.published_at desc,p.id) as fresh_rank,
 (2*ln(1+p.likes)+4*ln(1+p.saves)+ln(1+p.reads))/power(2+greatest(0,extract(epoch from(now()-p.published_at))/86400),0.7) as engagement
 from public.cafe_posts p where p.status='published' and p.published_at<=now()
 and (p_topic='' or p.topic=p_topic)
 and (p_query='' or concat_ws(' ',p.title,p.summary,p.topic) ilike '%'||replace(replace(lower(p_query),'cloud','claude'),'#','')||'%')
 and (p_mode<>'trending' or p.likes+p.saves+p.reads>0)
 )
 select (p).* from ranked order by
 case when p_mode='feed' and fresh_rank<=2 then 0 else 1 end,
 case when p_mode='feed' and fresh_rank<=2 then fresh_rank else null end,
 case when p_mode in ('feed','trending') then engagement else null end desc nulls last,
 (p).published_at desc,(p).id
 offset greatest(p_offset,0) limit least(greatest(p_limit,1),40)
$$;
revoke all on function public.cafe_feed(text,text,text,integer,integer) from public;
grant execute on function public.cafe_feed(text,text,text,integer,integer) to anon,authenticated,service_role;
create index if not exists cafe_posts_content_type on public.cafe_posts(content_type,published_at desc,id) where status='published';
create or replace function public.cafe_editorial_feed(p_content_type text,p_topic text,p_query text,p_offset integer,p_limit integer)
returns setof public.cafe_posts language sql stable security invoker set search_path='' as $$
 select p.* from public.cafe_posts p
 where p.status='published' and p.published_at<=now()
 and p_content_type in ('tip','update') and p.content_type=p_content_type
 and (p_topic='' or p.topic=p_topic)
 and (p_query='' or concat_ws(' ',p.title,p.summary,p.topic) ilike '%'||replace(replace(lower(p_query),'cloud','claude'),'#','')||'%')
 order by p.published_at desc,p.id
 offset greatest(p_offset,0) limit least(greatest(p_limit,1),40)
$$;
revoke all on function public.cafe_editorial_feed(text,text,text,integer,integer) from public;
grant execute on function public.cafe_editorial_feed(text,text,text,integer,integer) to anon,authenticated,service_role;
-- All write RPCs are server-only; counters change atomically on real row insertion/deletion.
create function public.cafe_react(p_user uuid,p_post uuid,p_kind text,p_enabled boolean) returns void language plpgsql security invoker set search_path='' as $$
declare changed integer;
begin
 if p_kind not in ('like','save') then raise exception 'Invalid reaction'; end if;
 if not exists(select 1 from public.cafe_posts where id=p_post and status='published' and published_at<=now()) then raise exception 'Post unavailable';end if;
 if p_enabled then insert into public.cafe_reactions(user_id,post_id,kind) values(p_user,p_post,p_kind) on conflict do nothing;else delete from public.cafe_reactions where user_id=p_user and post_id=p_post and kind=p_kind;end if;
 get diagnostics changed=row_count;
 if changed=1 then update public.cafe_posts set likes=likes+case when p_kind='like' then case when p_enabled then 1 else -1 end else 0 end,saves=saves+case when p_kind='save' then case when p_enabled then 1 else -1 end else 0 end where id=p_post;end if;
end $$;
create function public.cafe_record_read(p_post uuid,p_visitor uuid) returns void language plpgsql security invoker set search_path='' as $$
declare changed integer;
begin
 if not exists(select 1 from public.cafe_posts where id=p_post and status='published' and published_at<=now()) then return;end if;
 insert into public.cafe_reads(post_id,visitor,day) values(p_post,p_visitor,(now() at time zone 'America/Sao_Paulo')::date) on conflict do nothing;
 get diagnostics changed=row_count;if changed=1 then update public.cafe_posts set reads=reads+1 where id=p_post;end if;
end $$;
create function public.cafe_limit(p_scope text,p_bucket text,p_max integer) returns boolean language plpgsql security invoker set search_path='' as $$
declare n integer;
begin
 insert into public.cafe_rate_limits(scope,bucket,window_at,hits) values(p_scope,p_bucket,date_trunc('hour',now()),1) on conflict(scope,bucket,window_at) do update set hits=public.cafe_rate_limits.hits+1 returning hits into n;
 return n<=p_max;
end $$;
revoke all on function public.cafe_react(uuid,uuid,text,boolean),public.cafe_record_read(uuid,uuid),public.cafe_limit(text,text,integer) from public,anon,authenticated;
grant execute on function public.cafe_react(uuid,uuid,text,boolean),public.cafe_record_read(uuid,uuid),public.cafe_limit(text,text,integer) to service_role;
commit;
