-- Installed in production via Supabase migration media_library_reference_protection.
create or replace function public.cafe_media_in_use(p_url text) returns boolean language sql stable security invoker set search_path='' as $$
select exists(select 1 from public.cafe_posts p where split_part(split_part(p.image_url,'?',1),'#',1)=p_url)
or exists(select 1 from public.cafe_editions e cross join lateral jsonb_array_elements(case when jsonb_typeof(e.items)='array' then e.items else '[]'::jsonb end) i where split_part(split_part(i->>'image_url','?',1),'#',1)=p_url)
or exists(select 1 from public.cafe_editorial_candidates c cross join lateral jsonb_array_elements(c.evidence) i where c.status in ('pending_review','approved') and i->>'type'='image_candidate' and split_part(split_part(i->>'url','?',1),'#',1)=p_url)
or exists(select 1 from public.cafe_editorial_profiles p where split_part(split_part(p.avatar,'?',1),'#',1)=p_url)
or exists(select 1 from public.cafe_reader_profiles p where split_part(split_part(p.avatar_url,'?',1),'#',1)=p_url);
$$;
revoke all on function public.cafe_media_in_use(text) from public,anon,authenticated;
grant execute on function public.cafe_media_in_use(text) to service_role;
