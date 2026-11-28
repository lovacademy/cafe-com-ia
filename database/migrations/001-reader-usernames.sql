-- Apply after database/cafe-schema.sql, in the dedicated Café com IA database.
-- No public profile routes or grants. The server derives user_id from verified auth.
begin;
create table if not exists public.cafe_reader_profiles (
 user_id uuid primary key references auth.users(id) on delete cascade,
 username text not null unique check (username ~ '^[a-z0-9_]{3,24}$' and username ~ '[a-z0-9]' and username not in ('admin','administrator','administrador','lovacademy','cafecomia','cafe_com_ia','cafecomiacc','cafecomia_cc','suporte','support','moderador','moderator','root','system')),
 created_at timestamptz not null default now()
);
alter table public.cafe_reader_profiles enable row level security;
revoke all on public.cafe_reader_profiles from public,anon,authenticated;
grant select,insert on public.cafe_reader_profiles to service_role;
commit;
