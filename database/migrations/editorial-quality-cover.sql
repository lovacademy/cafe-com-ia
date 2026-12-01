CREATE OR REPLACE FUNCTION public.cafe_publish_candidate(p_event_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare c public.cafe_editorial_candidates%rowtype; v_id uuid; v_slug text; v_scope text; v_youtube text; v_cover jsonb; v_seo jsonb; d date:=(now() at time zone 'America/Sao_Paulo')::date;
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
 select e into v_cover from jsonb_array_elements(c.evidence) e
 where e->>'type'='image_candidate' and e->>'url' like 'https://%' and e->>'source_page' like 'https://%'
 and e->>'origin'='existing_web'
 and e->>'visually_reviewed'='true' and length(trim(e->>'alt')) between 5 and 300
 and coalesce(e->>'rights_verified','')<>'false'
 and not exists(select 1 from public.cafe_posts x where x.status='published' and x.image_url=e->>'url')
 limit 1;
 if v_cover is null then return jsonb_build_object('status','cover_required');end if;
 select e into v_seo from jsonb_array_elements(c.evidence) e where e->>'type'='seo_metadata' and length(trim(e->>'title')) between 10 and 90 and length(trim(e->>'description')) between 50 and 180 and length(trim(e->>'focus_keyphrase')) between 3 and 120 and jsonb_typeof(e->'keywords')='array' and jsonb_array_length(e->'keywords') between 2 and 8 limit 1;
 if v_seo is null then return jsonb_build_object('status','seo_required');end if;
 v_slug:=trim(both '-' from regexp_replace(lower(translate(c.headline,'áàâãäéèêëíìîïóòôõöúùûüç','aaaaaeeeeiiiiooooouuuuc')),'[^a-z0-9]+','-','g'));
 v_slug:=trim(both '-' from left(v_slug,160));
 if v_slug='' then return jsonb_build_object('status','slug_required');end if;
 if exists(select 1 from public.cafe_posts x where x.slug=v_slug or left(x.slug,-11)=v_slug) then return jsonb_build_object('status','slug_conflict');end if;
 v_youtube:=substring(c.youtube_url from '^https://www\.youtube\.com/watch\?v=([A-Za-z0-9_-]{11})$');
 begin
 insert into public.cafe_posts(slug,title,summary,paragraphs,topic,content_type,author,source_url,source_name,source_event_key,status,published_at,editorial_scope,editorial_score,youtube_id,image_url,image_alt,seo_title,seo_description,seo_focus_keyphrase,seo_keywords)
 values(v_slug,c.headline,c.summary,c.paragraphs,c.topic,c.content_type,'automatic',c.source_url,c.source_name,c.event_key,'published',now(),v_scope,c.editorial_score,v_youtube,v_cover->>'url',v_cover->>'alt',v_seo->>'title',v_seo->>'description',v_seo->>'focus_keyphrase',array(select jsonb_array_elements_text(v_seo->'keywords'))) returning id into v_id;
 exception when check_violation then return jsonb_build_object('status','blocked','reason',SQLERRM); when unique_violation then return jsonb_build_object('status','duplicate');end;
 update public.cafe_editorial_candidates set status='published',published_post_id=v_id where event_key=c.event_key;
 return jsonb_build_object('status','published','id',v_id,'slug',v_slug);
end $function$
;
revoke all on function public.cafe_publish_candidate(text) from public,anon,authenticated;
grant execute on function public.cafe_publish_candidate(text) to service_role;
notify pgrst,'reload schema';