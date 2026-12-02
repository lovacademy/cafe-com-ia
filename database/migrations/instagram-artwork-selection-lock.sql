-- Already applied to the external Café com IA Supabase project.
create table public.cafe_instagram_artworks (
 post_id uuid primary key references public.cafe_posts(id) on delete restrict,
 status text not null default 'draft' check(status in ('draft','ready')),
 title text not null check(char_length(title) between 1 and 180),
 image_url text,
 object_key text unique,
 selected_by uuid not null,
 selected_at timestamptz not null default now(),
 generated_at timestamptz,
 template_version text not null default 'ig-v2',
 check((status='draft' and object_key is null and generated_at is null) or (status='ready' and object_key is not null and generated_at is not null))
);
alter table public.cafe_instagram_artworks enable row level security;
revoke all on public.cafe_instagram_artworks from public,anon,authenticated;
grant select,insert,update on public.cafe_instagram_artworks to service_role;
