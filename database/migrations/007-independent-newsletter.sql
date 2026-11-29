create table if not exists public.cafe_newsletter_subscriptions (
 id uuid primary key default gen_random_uuid(), email text not null unique check(email=lower(trim(email)) and length(email)<=254), active boolean not null default false, consented_at timestamptz not null default now(), confirmed_at timestamptz, cancelled_at timestamptz, confirm_token uuid not null unique default gen_random_uuid(), unsubscribe_token uuid not null unique default gen_random_uuid(), expires_at timestamptz not null default now()+interval '48 hours', welcome_status text not null default 'pending' check(welcome_status in ('pending','sending','sent','failed')), welcome_updated_at timestamptz not null default now()
);
create table if not exists public.cafe_newsletter_deliveries (
 edition_date date not null references public.cafe_editions(edition_date), subscriber_id uuid not null references public.cafe_newsletter_subscriptions(id) on delete cascade, status text not null check(status in ('claimed','sent','failed')), updated_at timestamptz not null default now(), primary key(edition_date,subscriber_id)
);
alter table public.cafe_newsletter_subscriptions enable row level security;
alter table public.cafe_newsletter_deliveries enable row level security;
revoke all on public.cafe_newsletter_subscriptions,public.cafe_newsletter_deliveries from public,anon,authenticated;
grant select,insert,update,delete on public.cafe_newsletter_subscriptions,public.cafe_newsletter_deliveries to service_role;
create index if not exists cafe_newsletter_welcome_pending on public.cafe_newsletter_subscriptions(consented_at) where welcome_status='pending' and not active;
create index if not exists cafe_newsletter_active on public.cafe_newsletter_subscriptions(id) where active;
create or replace function public.cafe_newsletter_request(p_email text) returns void language sql security invoker set search_path='' as $$
 insert into public.cafe_newsletter_subscriptions(email) values (lower(trim(p_email)))
 on conflict(email) do update set active=false,confirmed_at=null,cancelled_at=null,consented_at=now(),confirm_token=gen_random_uuid(),unsubscribe_token=gen_random_uuid(),expires_at=now()+interval '48 hours',welcome_status='pending',welcome_updated_at=now()
 where not cafe_newsletter_subscriptions.active and (cafe_newsletter_subscriptions.cancelled_at is not null or cafe_newsletter_subscriptions.expires_at<=now() or (cafe_newsletter_subscriptions.welcome_status='failed' and cafe_newsletter_subscriptions.welcome_updated_at<now()-interval '1 hour'));
$$;
revoke all on function public.cafe_newsletter_request(text) from public,anon,authenticated;
grant execute on function public.cafe_newsletter_request(text) to service_role;
notify pgrst,'reload schema';