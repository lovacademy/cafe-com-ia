-- Apply after 001-reader-usernames.sql; only two small optimized editorial images.
begin;
create table if not exists public.cafe_editorial_profiles (
 author text primary key check(author in ('manual','automatic')),
 avatar text not null check(char_length(avatar)<=36000 and avatar ~ '^data:image/webp;base64,[A-Za-z0-9+/]+={0,2}$'),
 updated_at timestamptz not null default now()
);
alter table public.cafe_editorial_profiles enable row level security;
revoke all on public.cafe_editorial_profiles from public,anon,authenticated;
grant select on public.cafe_editorial_profiles to anon,authenticated;
grant select,insert,update on public.cafe_editorial_profiles to service_role;
create policy cafe_editorial_public_read on public.cafe_editorial_profiles for select to anon,authenticated using(true);
commit;
