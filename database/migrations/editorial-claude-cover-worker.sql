
create table if not exists public.cafe_cover_attempts (
 event_key text not null, attempt_day date not null, attempted_at timestamptz not null default now(), primary key(event_key,attempt_day)
);
alter table public.cafe_cover_attempts enable row level security;
revoke all on public.cafe_cover_attempts from public,anon,authenticated;
grant select,insert,update,delete on public.cafe_cover_attempts to service_role;
create or replace function public.cafe_claim_cover_work() returns jsonb language plpgsql set search_path='' as $$
declare c record; d date:=(now() at time zone 'America/Sao_Paulo')::date;
begin
 perform pg_advisory_xact_lock(91827365);
 if (select count(*) from public.cafe_cover_attempts where attempt_day=d)>=3 then return null; end if;
 select x.event_key,x.headline,x.summary,x.topic,x.source_url into c
 from public.cafe_editorial_candidates x left join public.cafe_posts p on p.id=x.published_post_id
 where ((x.status in ('pending_review','approved') and x.editorial_score>=80 and x.source_published_at between now()-interval '7 days' and now()
 and not exists(select 1 from jsonb_array_elements(x.evidence) e where e->>'type'='image_candidate' and e->>'visually_reviewed'='true'))
 or (x.status='published' and p.status='published' and p.author='automatic' and p.image_url is null and p.published_at>=now()-interval '3 days'))
 and not exists(select 1 from public.cafe_cover_attempts a where a.event_key=x.event_key and a.attempt_day>=d-1)
 order by (x.status='published') desc,x.editorial_score desc,x.source_published_at desc limit 1;
 if not found then return null; end if;
 insert into public.cafe_cover_attempts(event_key,attempt_day) values(c.event_key,d);
 return to_jsonb(c);
end $$;
create or replace function public.cafe_attach_automatic_cover(p_event_key text,p_evidence jsonb) returns jsonb language plpgsql set search_path='' as $$
declare c public.cafe_editorial_candidates%rowtype; p public.cafe_posts%rowtype;
begin
 if coalesce(p_evidence->>'type','')<>'image_candidate'
 or coalesce(p_evidence->>'url','') !~ '^https://assets\.cafecomia\.cc/covers/[0-9a-f]{64}\.(webp|jpg)$'
 or coalesce(p_evidence->>'source_page','') !~ '^https://commons\.wikimedia\.org/wiki/File:'
 or coalesce(p_evidence->>'license','') not in ('CC0','Public domain')
 or coalesce(p_evidence->>'rights_verified','')<>'true'
 or coalesce(p_evidence->>'visually_reviewed','')<>'true'
 or coalesce(p_evidence->>'origin','')<>'existing_web'
 or length(trim(coalesce(p_evidence->>'alt',''))) not between 5 and 300 then raise exception 'Invalid cover evidence'; end if;
 perform pg_advisory_xact_lock(91827364);
 select * into c from public.cafe_editorial_candidates where event_key=p_event_key for update;
 if not found then return jsonb_build_object('status','missing');end if;
 if c.status='published' then
 update public.cafe_posts set image_url=p_evidence->>'url',image_alt=p_evidence->>'alt',updated_at=now()
 where id=c.published_post_id and status='published' and author='automatic' and image_url is null returning * into p;
 if not found then return jsonb_build_object('status','skipped');end if;
 update public.cafe_editorial_candidates set evidence=evidence||jsonb_build_array(p_evidence) where event_key=p_event_key;
 return jsonb_build_object('status','attached','slug',p.slug);
 elsif c.status in ('pending_review','approved') and not exists(select 1 from jsonb_array_elements(c.evidence) e where e->>'type'='image_candidate' and e->>'visually_reviewed'='true') then
 update public.cafe_editorial_candidates set evidence=evidence||jsonb_build_array(p_evidence) where event_key=p_event_key;
 return jsonb_build_object('status','queued');
 end if;
 return jsonb_build_object('status','skipped');
end $$;
revoke all on function public.cafe_claim_cover_work() from public,anon,authenticated;
revoke all on function public.cafe_attach_automatic_cover(text,jsonb) from public,anon,authenticated;
grant execute on function public.cafe_claim_cover_work() to service_role;
grant execute on function public.cafe_attach_automatic_cover(text,jsonb) to service_role;
