-- Existing contacts are not sent retroactively; new validated submissions explicitly queue.
alter table public.cafe_contacts
 add column if not exists email_status text not null default 'not_queued' check (email_status in ('not_queued','pending','sending','sent','failed','partial')),
 add column if not exists email_updated_at timestamptz;
create index if not exists cafe_contacts_pending_idx on public.cafe_contacts(created_at) where email_status='pending';
alter table public.cafe_contacts enable row level security;
revoke all on public.cafe_contacts from anon,authenticated;
grant select,insert,update on public.cafe_contacts to service_role;
