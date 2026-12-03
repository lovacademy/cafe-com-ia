alter table public.cafe_posts drop constraint if exists cafe_posts_check;
alter table public.cafe_posts drop constraint if exists cafe_posts_paragraphs_check;
alter table public.cafe_posts add constraint cafe_posts_paragraphs_check check(cardinality(paragraphs)>=1);
create or replace function public.cafe_require_new_cover() returns trigger language plpgsql set search_path='' as $$
begin
 if new.status='published' and new.author='automatic' then
  if tg_op='INSERT' then
   if new.image_url is null or length(trim(coalesce(new.image_alt,'')))<5 then raise exception 'Capa editorial obrigatória' using errcode='23514';end if;
  elsif old.status is distinct from 'published' or old.image_url is distinct from new.image_url or old.image_alt is distinct from new.image_alt then
   if new.image_url is null or length(trim(coalesce(new.image_alt,'')))<5 then raise exception 'Capa editorial obrigatória' using errcode='23514';end if;
  end if;
 end if;
 return new;
end $$;
