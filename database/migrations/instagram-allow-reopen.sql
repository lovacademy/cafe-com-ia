-- Applied to the external Supabase project. Preserve the previous PNG while editing a reopened draft.
alter table public.cafe_instagram_artworks drop constraint cafe_instagram_artworks_check,
 add constraint cafe_instagram_artworks_check check (
 (status='draft' and object_key is null and generated_at is null)
 or (status in ('draft','ready') and object_key is not null and generated_at is not null)
 );
