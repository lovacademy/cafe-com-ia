begin;
create or replace function public.cafe_moderation_review(p_admin uuid,p_event uuid,p_approve boolean) returns jsonb language plpgsql security invoker set search_path='' as $$
declare ev public.cafe_moderation_events%rowtype; current_profile public.cafe_reader_profiles%rowtype; next_strikes integer;
begin
 select * into ev from public.cafe_moderation_events where id=p_event and decision='review' for update;
 if not found then raise exception 'Already reviewed';end if;
 if ev.user_id is not null then select * into current_profile from public.cafe_reader_profiles where user_id=ev.user_id for update;end if;
 if p_approve then
  if ev.user_id is null or ev.post_id is null or ev.content is null then raise exception 'Unavailable';end if;
  perform public.cafe_comment_create(ev.user_id,ev.post_id,ev.parent_id,ev.content);
  if current_profile.moderation_status='restricted' and current_profile.moderation_reason='Possível ameaça grave — aguardando revisão' and not exists(select 1 from public.cafe_moderation_events where user_id=ev.user_id and id<>ev.id and decision='review' and score>=9) then
   update public.cafe_reader_profiles set moderation_status='active',restricted_until=null,moderation_reason=null where user_id=ev.user_id;
  end if;
 elsif ev.user_id is not null and ev.reason not in ('Comentário repetido','Excesso de links','Verificação automática indisponível') then
  next_strikes:=coalesce(current_profile.strikes,0)+1;
  if current_profile.moderation_status='banned' then update public.cafe_reader_profiles set strikes=next_strikes where user_id=ev.user_id;
  elsif next_strikes>=5 then update public.cafe_reader_profiles set strikes=next_strikes,moderation_status='banned',restricted_until=null,moderation_reason='Violações reiteradas das regras da comunidade: '||ev.reason where user_id=ev.user_id;
  elsif next_strikes>=2 then update public.cafe_reader_profiles set strikes=next_strikes,moderation_status='restricted',restricted_until=greatest(coalesce(restricted_until,now()),now()+case when next_strikes=2 then interval '12 hours' else interval '7 days' end),moderation_reason=ev.reason where user_id=ev.user_id;
  else update public.cafe_reader_profiles set strikes=next_strikes where user_id=ev.user_id;end if;
 end if;
 update public.cafe_moderation_events set decision=case when p_approve then 'approved' else 'rejected' end,reviewed_by=p_admin,reviewed_at=now() where id=p_event;
 return jsonb_build_object('ok',true);
end $$;
notify pgrst,'reload schema';
commit;