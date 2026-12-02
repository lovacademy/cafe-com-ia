-- Applied to the external Supabase project.
alter table public.cafe_instagram_artworks add column position integer not null default 50 check(position between 0 and 100), add column revision uuid not null default gen_random_uuid();
