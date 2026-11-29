-- Dedicated Café com IA Supabase only. Existing posts stay unclassified until reviewed.
begin;
alter table public.cafe_posts add column if not exists content_type text check(content_type in ('tip','update'));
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
notify pgrst, 'reload schema';
commit;
