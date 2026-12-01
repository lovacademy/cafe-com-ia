begin;
alter table public.cafe_reader_profiles add column if not exists avatar_url text, add column if not exists moderation_status text not null default 'active' check(moderation_status in ('active','restricted','banned')), add column if not exists restricted_until timestamptz, add column if not exists moderation_reason text, add column if not exists strikes integer not null default 0, add column if not exists username_changed_at timestamptz;
grant update,delete on public.cafe_reader_profiles to service_role;
create table if not exists public.cafe_moderation_events(id uuid primary key default gen_random_uuid(),user_id uuid references public.cafe_reader_profiles(user_id) on delete set null,post_id uuid references public.cafe_posts(id) on delete set null,parent_id uuid references public.cafe_comments(id) on delete set null,content text,reason text not null,decision text not null check(decision in ('review','rejected','rate','admin','approved','dismissed')),score integer not null default 0,created_at timestamptz not null default now(),reviewed_at timestamptz,reviewed_by uuid);
create index if not exists cafe_mod_events_user_time on public.cafe_moderation_events(user_id,created_at desc);
create table if not exists public.cafe_moderation_terms(term text primary key,reason text not null,score integer not null check(score between 1 and 10),active boolean not null default true);
insert into public.cafe_moderation_terms(term,reason,score) values ('vou te matar','Ameaça de violência',10),('vou matar voce','Ameaça de violência',10),('merece morrer','Incitação à violência',7),('vai se matar','Assédio grave',8),('filho da puta','Insulto direcionado',5),('vai tomar no cu','Insulto direcionado',5),('ganhe dinheiro facil','Possível golpe ou spam',5),('renda garantida','Possível golpe ou spam',5),('envie seu pix','Possível fraude',6) on conflict do nothing;
create table if not exists public.cafe_comment_reports(id uuid primary key default gen_random_uuid(),comment_id uuid not null references public.cafe_comments(id) on delete cascade,reporter_id uuid references auth.users(id) on delete set null,reason text not null,created_at timestamptz not null default now(),resolved_at timestamptz,unique(comment_id,reporter_id));
create table if not exists public.cafe_moderation_mail(id uuid primary key default gen_random_uuid(),user_id uuid references auth.users(id) on delete set null,email text not null,reason text not null,kind text not null check(kind in ('banned','restricted')),until_at timestamptz,status text not null default 'pending' check(status in ('pending','sending','sent','failed')),created_at timestamptz not null default now(),updated_at timestamptz not null default now());
alter table public.cafe_moderation_events enable row level security;
alter table public.cafe_moderation_terms enable row level security;
alter table public.cafe_comment_reports enable row level security;
alter table public.cafe_moderation_mail enable row level security;
revoke all on public.cafe_moderation_events,public.cafe_moderation_terms,public.cafe_comment_reports,public.cafe_moderation_mail from public,anon,authenticated;
grant select,insert,update,delete on public.cafe_moderation_events,public.cafe_moderation_terms,public.cafe_comment_reports,public.cafe_moderation_mail to service_role;
create or replace function public.cafe_moderation_notice() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.moderation_status in ('banned','restricted') and (old.moderation_status is distinct from new.moderation_status or old.restricted_until is distinct from new.restricted_until) then
 insert into public.cafe_moderation_mail(user_id,email,reason,kind,until_at) select new.user_id,u.email,coalesce(new.moderation_reason,'Violação das regras da comunidade'),new.moderation_status,new.restricted_until from auth.users u where u.id=new.user_id and u.email is not null;
 end if;return new;
end $$;
-- Service role cannot read auth.users directly in trigger; use a narrowly scoped definer in private schema.
create schema if not exists cafe_private;
revoke all on schema cafe_private from public,anon,authenticated;
create or replace function cafe_private.moderation_notice() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.moderation_status in ('banned','restricted') and (old.moderation_status is distinct from new.moderation_status or old.restricted_until is distinct from new.restricted_until) then
 insert into public.cafe_moderation_mail(user_id,email,reason,kind,until_at) select new.user_id,u.email,coalesce(new.moderation_reason,'Violação das regras da comunidade'),new.moderation_status,new.restricted_until from auth.users u where u.id=new.user_id and u.email is not null;
 end if;return new;
end $$;
revoke all on function cafe_private.moderation_notice() from public,anon,authenticated;
drop function public.cafe_moderation_notice();
drop trigger if exists cafe_moderation_notice on public.cafe_reader_profiles;
create trigger cafe_moderation_notice after update of moderation_status,restricted_until on public.cafe_reader_profiles for each row execute function cafe_private.moderation_notice();
create or replace function public.cafe_moderated_comment(p_user uuid,p_post uuid,p_parent uuid,p_content text,p_ai text default 'safe') returns jsonb language plpgsql security invoker set search_path='' as $$
declare pr public.cafe_reader_profiles%rowtype; normalized text; score integer:=0; reason text; termrow record; n integer; recent integer; result jsonb; strikes_now integer; until_time timestamptz;
begin
 select * into pr from public.cafe_reader_profiles where user_id=p_user for update;
 if not found then return jsonb_build_object('decision','rejected','message','Conclua seu cadastro.');end if;
 if pr.moderation_status='banned' or (pr.moderation_status='restricted' and (pr.restricted_until is null or pr.restricted_until>now())) then return jsonb_build_object('decision','blocked','message','Sua conta está restrita. Consulte seu perfil para saber o motivo.');end if;
 if pr.moderation_status='restricted' then update public.cafe_reader_profiles set moderation_status='active',restricted_until=null where user_id=p_user;end if;
 if char_length(btrim(p_content)) not between 1 and 1000 then return jsonb_build_object('decision','rejected','message','Comentário inválido.');end if;
 if not exists(select 1 from public.cafe_posts where id=p_post and status='published' and published_at<=now()) then return jsonb_build_object('decision','rejected','message','Publicação indisponível.');end if;
 if p_parent is not null and not exists(select 1 from public.cafe_comments where id=p_parent and post_id=p_post and not removed and user_id is not null) then return jsonb_build_object('decision','rejected','message','Resposta indisponível.');end if;
 select count(*) into n from (select created_at from public.cafe_comments where user_id=p_user union all select created_at from public.cafe_moderation_events where user_id=p_user and decision in ('review','rejected')) a where created_at>now()-interval '20 seconds';
 select count(*) into recent from (select created_at from public.cafe_comments where user_id=p_user union all select created_at from public.cafe_moderation_events where user_id=p_user and decision in ('review','rejected')) a where created_at>now()-interval '3 minutes';
 if n>0 or recent>=3 or (select count(*) from public.cafe_comments where user_id=p_user and created_at>now()-interval '1 hour')>=10 or (select count(*) from public.cafe_comments where user_id=p_user and created_at>now()-interval '1 day')>=20 then return jsonb_build_object('decision','rate','message','Aguarde um pouco antes de publicar novamente.');end if;
 normalized:=btrim(regexp_replace(translate(lower(p_content),'áàâãäéèêëíìîïóòôõöúùûüç','aaaaaeeeeiiiiooooouuuuc'),'[^a-z0-9]+',' ','g'));
 if exists(select 1 from public.cafe_comments where user_id=p_user and created_at>now()-interval '1 day' and not removed and btrim(regexp_replace(translate(lower(content),'áàâãäéèêëíìîïóòôõöúùûüç','aaaaaeeeeiiiiooooouuuuc'),'[^a-z0-9]+',' ','g'))=normalized) then score:=6;reason:='Comentário repetido';end if;
 if (select count(*) from regexp_matches(p_content,'https?://|www[.]','gi'))>2 then score:=greatest(score,5);reason:='Excesso de links';end if;
 if p_content ~ '(.)\1{12,}' and char_length(p_content)>30 then score:=greatest(score,4);reason:='Repetição excessiva';end if;
 select t.reason,t.score into termrow from public.cafe_moderation_terms t where t.active and position(' '||t.term||' ' in ' '||normalized||' ')>0 order by t.score desc limit 1;
 if found and termrow.score>score then score:=termrow.score;reason:=termrow.reason;end if;
 if p_ai<>'safe' then
  if score<5 then reason:=case when p_ai='unavailable' then 'Verificação automática indisponível' else 'Possível violação de segurança: '||left(p_ai,80) end;score:=4;end if;
 end if;
 if score>=4 then
  -- Ambiguous AI/keyword flags are held for human review; repeated confirmed-pattern spam escalates.
  insert into public.cafe_moderation_events(user_id,post_id,parent_id,content,reason,decision,score) values(p_user,p_post,p_parent,p_content,coalesce(reason,'Revisão de segurança'),'review',score);
  if reason='Comentário repetido' or reason='Excesso de links' then
   strikes_now:=pr.strikes+1;
   if strikes_now>=5 then update public.cafe_reader_profiles set strikes=strikes_now,moderation_status='banned',restricted_until=null,moderation_reason='Spam reiterado após restrições anteriores' where user_id=p_user;
   elsif strikes_now>=2 then until_time:=now()+case when strikes_now=2 then interval '12 hours' else interval '7 days' end;update public.cafe_reader_profiles set strikes=strikes_now,moderation_status='restricted',restricted_until=until_time,moderation_reason=reason where user_id=p_user;
   else update public.cafe_reader_profiles set strikes=strikes_now where user_id=p_user;end if;
  elsif score>=9 then update public.cafe_reader_profiles set moderation_status='restricted',restricted_until=now()+interval '12 hours',moderation_reason='Possível ameaça grave — aguardando revisão' where user_id=p_user;end if;
  return jsonb_build_object('decision','review','message','Seu comentário foi retido para revisão das regras da comunidade.');
 end if;
 result:=public.cafe_comment_create(p_user,p_post,p_parent,p_content);return result||jsonb_build_object('decision','published');
end $$;
create or replace function public.cafe_moderation_users(p_offset integer,p_query text) returns jsonb language plpgsql security invoker set search_path='' as $$
begin
 return coalesce((select jsonb_agg(to_jsonb(r)) from (select p.user_id,p.username,p.avatar_url,p.moderation_status,p.restricted_until,p.moderation_reason,p.strikes,p.created_at,(select count(*) from public.cafe_comments c where c.user_id=p.user_id and not c.removed) comments from public.cafe_reader_profiles p where p_query='' or p.username ilike '%'||p_query||'%' order by p.created_at desc offset greatest(p_offset,0) limit 31) r),'[]'::jsonb);
end $$;
create or replace function public.cafe_moderation_admin(p_admin uuid,p_target uuid,p_action text,p_reason text) returns jsonb language plpgsql security invoker set search_path='' as $$
begin
 if p_admin=p_target then raise exception 'Cannot moderate self';end if;
 if p_action not in ('active','restricted','banned','reset','remove_avatar') then raise exception 'Invalid action';end if;
 if p_action='reset' then update public.cafe_reader_profiles set strikes=0 where user_id=p_target;
 elsif p_action='remove_avatar' then update public.cafe_reader_profiles set avatar_url=null where user_id=p_target;
 else update public.cafe_reader_profiles set moderation_status=p_action,restricted_until=case when p_action='restricted' then now()+interval '7 days' else null end,moderation_reason=case when p_action='active' then null else p_reason end where user_id=p_target;end if;
 insert into public.cafe_moderation_events(user_id,reason,decision,reviewed_by,reviewed_at) values(p_target,p_action||': '||p_reason,'admin',p_admin,now());
 return jsonb_build_object('ok',true);
end $$;
create or replace function public.cafe_moderation_review(p_admin uuid,p_event uuid,p_approve boolean) returns jsonb language plpgsql security invoker set search_path='' as $$
declare ev public.cafe_moderation_events%rowtype;
begin
 select * into ev from public.cafe_moderation_events where id=p_event and decision='review' for update;
 if not found then raise exception 'Already reviewed';end if;
 if p_approve then
 if ev.user_id is null or ev.post_id is null or ev.content is null then raise exception 'Unavailable';end if;
 perform public.cafe_comment_create(ev.user_id,ev.post_id,ev.parent_id,ev.content);
 end if;
 update public.cafe_moderation_events set decision=case when p_approve then 'approved' else 'dismissed' end,reviewed_by=p_admin,reviewed_at=now() where id=p_event;
 return jsonb_build_object('ok',true);
end $$;
create or replace function cafe_private.reader_email_changed() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if old.email is distinct from new.email and new.email_confirmed_at is not null and exists(select 1 from public.cafe_reader_profiles where user_id=new.id) then
  update public.cafe_newsletter_subscriptions set email=lower(new.email) where email=lower(old.email) and not exists(select 1 from public.cafe_newsletter_subscriptions where email=lower(new.email));
  update public.cafe_newsletter_subscriptions set active=false,cancelled_at=now() where email=lower(old.email);
 end if;return new;
end $$;
revoke all on function cafe_private.reader_email_changed() from public,anon,authenticated;
drop trigger if exists cafe_reader_email_changed on auth.users;
create trigger cafe_reader_email_changed after update of email on auth.users for each row execute function cafe_private.reader_email_changed();
create or replace function public.cafe_comment_previews(p_posts uuid[]) returns jsonb
language sql stable security invoker set search_path='' as $$
 select coalesce(jsonb_object_agg(p.id,jsonb_build_object('count',coalesce(t.n,0),'items',coalesce(top.items,'[]'::jsonb))), '{}'::jsonb)
 from public.cafe_posts p
 left join lateral (select count(*) n from public.cafe_comments c where c.post_id=p.id and not c.removed and c.user_id is not null) t on true
 left join lateral (
  select jsonb_agg(to_jsonb(r) order by r.likes desc,r.created_at desc,r.id) items from (
   select c.id,c.content,c.created_at,pr.username,pr.avatar_url,(select count(*) from public.cafe_comment_likes l where l.comment_id=c.id) likes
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
   case when c.removed or c.user_id is null then null else pr.avatar_url end avatar_url,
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

revoke all on function public.cafe_moderated_comment(uuid,uuid,uuid,text,text),public.cafe_moderation_users(integer,text),public.cafe_moderation_admin(uuid,uuid,text,text),public.cafe_moderation_review(uuid,uuid,boolean) from public,anon,authenticated;
grant execute on function public.cafe_moderated_comment(uuid,uuid,uuid,text,text),public.cafe_moderation_users(integer,text),public.cafe_moderation_admin(uuid,uuid,text,text),public.cafe_moderation_review(uuid,uuid,boolean) to service_role;
notify pgrst,'reload schema';
commit;