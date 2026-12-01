begin;
alter table public.cafe_reader_profiles add column if not exists username_change_count smallint not null default 0 check(username_change_count between 0 and 3), add column if not exists username_locked_until timestamptz;
create or replace function public.cafe_username_change_window() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.username is not distinct from old.username then
  new.username_change_count:=old.username_change_count;new.username_locked_until:=old.username_locked_until;new.username_changed_at:=old.username_changed_at;return new;
 end if;
 if old.username_locked_until>now() then raise exception 'Username cooldown' using errcode='PT429';end if;
 new.username_change_count:=case when old.username_locked_until is not null and old.username_locked_until<=now() then 1 else least(old.username_change_count+1,3) end;
 new.username_locked_until:=case when new.username_change_count=3 then now()+interval '7 days' else null end;
 new.username_changed_at:=now();
 return new;
end $$;
revoke all on function public.cafe_username_change_window() from public,anon,authenticated;
grant execute on function public.cafe_username_change_window() to service_role;
drop trigger if exists cafe_username_change_window on public.cafe_reader_profiles;
create trigger cafe_username_change_window before update of username,username_change_count,username_locked_until,username_changed_at on public.cafe_reader_profiles for each row execute function public.cafe_username_change_window();
notify pgrst,'reload schema';
commit;