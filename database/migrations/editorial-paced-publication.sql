CREATE OR REPLACE FUNCTION public.cafe_enforce_editorial_quota()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare d date:=(new.published_at at time zone 'America/Sao_Paulo')::date; old_id uuid; daily_max int;
begin
 if new.status<>'published' then return new; end if;
 if tg_op='UPDATE' then
 old_id:=old.id;
 if old.status='published' and old.published_at=new.published_at and old.editorial_scope=new.editorial_scope and old.content_type is not distinct from new.content_type then return new; end if;
 end if;
 perform pg_advisory_xact_lock(91827364);
 daily_max:=10;
 if (select count(*) from public.cafe_posts p where p.status in ('published','withdrawn') and p.id is distinct from old_id and (p.published_at at time zone 'America/Sao_Paulo')::date=d)>=daily_max then raise exception 'Limite diário de publicações atingido' using errcode='23514';end if;
 if new.editorial_scope='general' and (select count(*) from public.cafe_posts p where p.status in ('published','withdrawn') and p.editorial_scope='general' and p.id is distinct from old_id and (p.published_at at time zone 'America/Sao_Paulo')::date=d)>=2 then raise exception 'Limite de 2 notícias complementares atingido' using errcode='23514';end if;
 if new.content_type='tip' and (select count(*) from public.cafe_posts p where p.status in ('published','withdrawn') and p.content_type='tip' and p.id is distinct from old_id and (p.published_at at time zone 'America/Sao_Paulo')::date>=date_trunc('week',d::timestamp)::date and (p.published_at at time zone 'America/Sao_Paulo')::date<date_trunc('week',d::timestamp)::date+7)>=3 then raise exception 'Limite de 3 dicas semanais atingido' using errcode='23514';end if;
 return new;
end $function$
;
CREATE OR REPLACE FUNCTION public.cafe_publish_candidate(p_event_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare c public.cafe_editorial_candidates%rowtype; v_id uuid; v_slug text; v_scope text; v_youtube text; d date:=(now() at time zone 'America/Sao_Paulo')::date;
begin
 perform pg_advisory_xact_lock(91827364);
 select * into c from public.cafe_editorial_candidates where event_key=p_event_key for update;
 if not found then return jsonb_build_object('status','missing');end if;
 if c.status='published' then return jsonb_build_object('status','already_published','id',c.published_post_id);end if;
 if c.status not in ('pending_review','approved') or c.editorial_score<80 or jsonb_array_length(c.evidence)=0 or (c.source_published_at at time zone 'America/Sao_Paulo')::date<d-7 or c.source_published_at>now() or c.source_url not like 'https://%' or not (starts_with(c.relevance_reason,'[CORE]') or starts_with(c.relevance_reason,'[GERAL]')) then return jsonb_build_object('status','ineligible');end if;
 v_scope:=case when c.relevance_reason like '[GERAL]%' then 'general' else 'core' end;
 if exists(select 1 from public.cafe_posts where source_event_key=c.event_key) then return jsonb_build_object('status','duplicate');end if;
 if extract(hour from now() at time zone 'America/Sao_Paulo') not between 7 and 22 then return jsonb_build_object('status','outside_publication_hours');end if;
 if (select count(*) from public.cafe_posts where status in ('published','withdrawn') and (published_at at time zone 'America/Sao_Paulo')::date=d)>=10 then return jsonb_build_object('status','daily_quota_complete');end if;
 if exists(select 1 from public.cafe_posts where status in ('published','withdrawn') and published_at<=now() and published_at>now()-interval '2 hours') then return jsonb_build_object('status','publication_interval_pending');end if;
 v_slug:=trim(both '-' from regexp_replace(lower(translate(c.headline,'áàâãäéèêëíìîïóòôõöúùûüç','aaaaaeeeeiiiiooooouuuuc')),'[^a-z0-9]+','-','g'));
 v_slug:=left(v_slug,140)||'-'||left(md5(c.event_key),10);
 v_youtube:=substring(c.youtube_url from '^https://www\.youtube\.com/watch\?v=([A-Za-z0-9_-]{11})$');
 begin
 insert into public.cafe_posts(slug,title,summary,paragraphs,topic,content_type,author,source_url,source_name,source_event_key,status,published_at,editorial_scope,editorial_score,youtube_id)
 values(v_slug,c.headline,c.summary,c.paragraphs,c.topic,c.content_type,'automatic',c.source_url,c.source_name,c.event_key,'published',now(),v_scope,c.editorial_score,v_youtube) returning id into v_id;
 exception when check_violation then return jsonb_build_object('status','blocked','reason',SQLERRM); when unique_violation then return jsonb_build_object('status','duplicate');end;
 update public.cafe_editorial_candidates set status='published',published_post_id=v_id where event_key=c.event_key;
 return jsonb_build_object('status','published','id',v_id,'slug',v_slug);
end $function$
;
notify pgrst,'reload schema';