-- Em Alta: surface up to three recent publications without faking engagement.
-- Keep the existing signal threshold and time-decayed ranking for the rest.
create or replace function public.cafe_feed(p_mode text,p_topic text,p_query text,p_offset integer,p_limit integer) returns setof public.cafe_posts language sql stable set search_path='' as $$
with ranked as (
select p,row_number() over(order by p.published_at desc,p.id) as fresh_rank,
greatest(0,extract(epoch from(now()-p.published_at))/86400) as age,
(3*ln(1+p.likes)+5*ln(1+p.saves)+2*ln(1+p.clicks)+ln(1+p.reads)+0.5*ln(1+p.views))/power(1+greatest(0,extract(epoch from(now()-p.published_at))/86400),0.8) as engagement
from public.cafe_posts p where p.status='published' and p.published_at<=now()
and (p_topic='' or p.topic=p_topic)
and (p_query='' or concat_ws(' ',p.title,p.summary,p.topic) ilike '%'||replace(replace(lower(p_query),'cloud','claude'),'#','')||'%')
and (p_mode<>'trending' or p.published_at>=now()-interval '7 days')
), featured as (
select (p).id as id from ranked where fresh_rank>5 and age>=1 and age<=7 and engagement>=10 and ((p).likes+(p).saves>=5 or (p).clicks>=20) order by engagement desc,(p).published_at desc,(p).id limit 1
)
select (r.p).* from ranked r
where p_mode<>'trending'
   or (r.fresh_rank<=3 and r.age<=1)
   or ((r.p).likes+(r.p).saves>=1 or (r.p).clicks>=3 or (r.p).reads>=3)
order by
case when p_mode='trending' and r.fresh_rank<=3 and r.age<=1 then 0 else 1 end,
case when p_mode='trending' and r.fresh_rank<=3 and r.age<=1 then r.fresh_rank else null end asc nulls last,
case when p_mode='feed' then case when r.fresh_rank<=5 then 0 when (r.p).id=(select id from featured) then 1 else 2 end else 0 end,
case when p_mode='trending' then r.engagement else null end desc nulls last,
(r.p).published_at desc,(r.p).id offset greatest(p_offset,0) limit least(greatest(p_limit,1),40)
$$;