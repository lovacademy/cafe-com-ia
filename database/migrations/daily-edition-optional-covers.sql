CREATE OR REPLACE FUNCTION public.cafe_prepare_daily_edition(p_date date DEFAULT ((now() AT TIME ZONE 'America/Sao_Paulo'::text))::date)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare selected jsonb; today date:=(now() at time zone 'America/Sao_Paulo')::date;
begin
 if p_date<>today then return jsonb_build_object('status','invalid_date');end if;
 perform pg_advisory_xact_lock(91827365);
 if exists(select 1 from public.cafe_editions where edition_date=p_date) then return jsonb_build_object('status','already_prepared','date',p_date);end if;
 with eligible as (
 select p.*, (coalesce(p.editorial_score,0)+least(20,coalesce(p.likes,0)*3+coalesce(p.saves,0)*5+coalesce(p.clicks,0)+coalesce(p.reads,0))) as rank_score,
 (coalesce(p.editorial_score,0)>=85 or coalesce(p.saves,0)>=1 or coalesce(p.likes,0)>=2 or (coalesce(p.clicks,0)>=3 and coalesce(p.views,0)>=5)) as in_trend
 from public.cafe_posts p where p.status='published' and p.published_at>=((p_date-1)::timestamp at time zone 'America/Sao_Paulo') and p.published_at<(p_date::timestamp at time zone 'America/Sao_Paulo')
 and not exists(select 1 from public.cafe_editions e cross join lateral jsonb_array_elements(e.items) i where i->>'slug'=p.slug)
 ), ranked as (select e.*,row_number() over(order by rank_score desc,published_at desc,slug) as rn,bool_or(in_trend) over() as any_trending from eligible e)
 select jsonb_agg(jsonb_build_object('slug',p.slug,'title',p.title,'summary',p.summary,'topic',p.topic,'image_url',p.image_url,'image_alt',p.image_alt) order by p.rank_score desc,p.published_at desc,p.slug) into selected
 from ranked p where p.in_trend or (not p.any_trending and p.rn=1);
 if selected is null then return jsonb_build_object('status','no_new_posts','date',p_date);end if;
 insert into public.cafe_editions(edition_date,title,items,published_at) values(p_date,'Bom dia! Seu café está servido.',selected,greatest(now(),(p_date+time '07:00') at time zone 'America/Sao_Paulo')) on conflict(edition_date) do nothing;
 return jsonb_build_object('status','prepared','date',p_date,'items',jsonb_array_length(selected));
end $function$;
