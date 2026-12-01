-- Café com IA: authenticated discussion, service-only data access.
begin;
create table if not exists public.cafe_comments (
 id uuid primary key default gen_random_uuid(),
 post_id uuid not null references public.cafe_posts(id) on delete cascade,
 user_id uuid references public.cafe_reader_profiles(user_id) on delete set null,
 parent_id uuid,
 content text not null check(char_length(content) between 1 and 1000),
 created_at timestamptz not null default now(),
 removed boolean not null default false,
 unique(post_id,id),
 foreign key(post_id,parent_id) references public.cafe_comments(post_id,id) on delete cascade
);
create table if not exists public.cafe_comment_likes (
 comment_id uuid not null references public.cafe_comments(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 primary key(comment_id,user_id)
);
create index if not exists cafe_comments_post_parent_idx on public.cafe_comments(post_id,parent_id,created_at desc,id);
create index if not exists cafe_comments_user_idx on public.cafe_comments(user_id);
create index if not exists cafe_comment_likes_user_idx on public.cafe_comment_likes(user_id);
alter table public.cafe_comments enable row level security;
alter table public.cafe_comment_likes enable row level security;
revoke all on public.cafe_comments,public.cafe_comment_likes from public,anon,authenticated;
grant select,insert,update,delete on public.cafe_comments,public.cafe_comment_likes to service_role;

-- One batch query for the feed; no identity or email exposed.
create or replace function public.cafe_comment_previews(p_posts uuid[]) returns jsonb
language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_object_agg(p.id,jsonb_build_object('count',coalesce(t.n,0),'items',coalesce(top.items,'[]'::jsonb))), '{}'::jsonb)
 from public.cafe_posts p
 left join lateral (select count(*) n from public.cafe_comments c where c.post_id=p.id and not c.removed and c.user_id is not null) t on true
 left join lateral (
  select jsonb_agg(to_jsonb(r) order by r.likes desc,r.created_at desc,r.id) items from (
   select c.id,c.content,c.created_at,pr.username,(select count(*) from public.cafe_comment_likes l where l.comment_id=c.id) likes
   from public.cafe_comments c join public.cafe_reader_profiles pr on pr.user_id=c.user_id
   where c.post_id=p.id and c.parent_id is null and not c.removed
   order by likes desc,c.created_at desc,c.id limit 5
  ) r
 ) top on true
 where p.id=any(p_posts) and p.status='published' and p.published_at<=now()
$$;
create or replace function public.cafe_comment_list(p_post uuid,p_parent uuid,p_offset integer,p_viewer uuid,p_admin boolean) returns jsonb
language sql stable security invoker set search_path='' as $$
 with visible as (
  select c.id,c.parent_id,c.created_at,
   case when c.removed or c.user_id is null then null else pr.username end username,
   case when c.removed or c.user_id is null then 'Comentário removido.' else c.content end content,
   (c.removed or c.user_id is null) removed,
   case when c.removed or c.user_id is null then 0 else (select count(*) from public.cafe_comment_likes l where l.comment_id=c.id) end likes,
   (select count(*) from public.cafe_comments r where r.parent_id=c.id) replies,
   (not c.removed and c.user_id is not null and exists(select 1 from public.cafe_comment_likes l where l.comment_id=c.id and l.user_id=p_viewer)) liked,
   (not c.removed and c.user_id is not null and (coalesce(c.user_id=p_viewer,false) or p_admin)) can_remove
  from public.cafe_comments c join public.cafe_posts p on p.id=c.post_id
  left join public.cafe_reader_profiles pr on pr.user_id=c.user_id
  where c.post_id=p_post and c.parent_id is not distinct from p_parent and p.status='published' and p.published_at<=now()
  and (not c.removed and c.user_id is not null or exists(select 1 from public.cafe_comments r where r.parent_id=c.id))
 ), page as (
  select * from visible order by likes desc,created_at desc,id offset greatest(p_offset,0) limit 21
 )
 select jsonb_build_object('items',coalesce((select jsonb_agg(to_jsonb(page) order by likes desc,created_at desc,id) from page),'[]'::jsonb),
 'count',(select count(*) from public.cafe_comments c join public.cafe_posts p on p.id=c.post_id where c.post_id=p_post and not c.removed and c.user_id is not null and p.status='published' and p.published_at<=now()))
$$;
create or replace function public.cafe_comment_create(p_user uuid,p_post uuid,p_parent uuid,p_content text) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare new_id uuid; depth integer;
begin
 if not exists(select 1 from public.cafe_posts where id=p_post and status='published' and published_at<=now()) then raise exception 'Post unavailable';end if;
 if not exists(select 1 from public.cafe_reader_profiles where user_id=p_user) then raise exception 'Profile unavailable';end if;
 if p_parent is not null then
  if not exists(select 1 from public.cafe_comments where id=p_parent and post_id=p_post and not removed and user_id is not null) then raise exception 'Comment unavailable';end if;
  with recursive ancestors as (select id,parent_id,1 d from public.cafe_comments where id=p_parent union all select c.id,c.parent_id,a.d+1 from public.cafe_comments c join ancestors a on c.id=a.parent_id where a.d<5) select max(d) into depth from ancestors;
  if depth>=4 then raise exception 'Thread depth limit';end if;
 end if;
 insert into public.cafe_comments(post_id,user_id,parent_id,content) values(p_post,p_user,p_parent,btrim(p_content)) returning id into new_id;
 return jsonb_build_object('id',new_id);
end $$;
create or replace function public.cafe_comment_like(p_user uuid,p_comment uuid,p_enabled boolean) returns jsonb
language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from public.cafe_comments c join public.cafe_posts p on p.id=c.post_id where c.id=p_comment and not c.removed and c.user_id is not null and p.status='published' and p.published_at<=now()) then raise exception 'Comment unavailable';end if;
 if p_enabled then insert into public.cafe_comment_likes(comment_id,user_id) values(p_comment,p_user) on conflict do nothing;
 else delete from public.cafe_comment_likes where comment_id=p_comment and user_id=p_user;end if;
 return jsonb_build_object('likes',(select count(*) from public.cafe_comment_likes where comment_id=p_comment),'liked',p_enabled);
end $$;
create or replace function public.cafe_comment_remove(p_user uuid,p_comment uuid,p_admin boolean) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare changed integer;
begin
 update public.cafe_comments set removed=true,content='Comentário removido.' where id=p_comment and not removed and (user_id=p_user or p_admin);
 get diagnostics changed=row_count;
 if changed<>1 then raise exception 'Comment unavailable';end if;
 delete from public.cafe_comment_likes where comment_id=p_comment;
 return jsonb_build_object('ok',true);
end $$;
revoke all on function public.cafe_comment_previews(uuid[]),public.cafe_comment_list(uuid,uuid,integer,uuid,boolean),public.cafe_comment_create(uuid,uuid,uuid,text),public.cafe_comment_like(uuid,uuid,boolean),public.cafe_comment_remove(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.cafe_comment_previews(uuid[]),public.cafe_comment_list(uuid,uuid,integer,uuid,boolean),public.cafe_comment_create(uuid,uuid,uuid,text),public.cafe_comment_like(uuid,uuid,boolean),public.cafe_comment_remove(uuid,uuid,boolean) to service_role;
notify pgrst,'reload schema';
commit;
