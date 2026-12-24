-- A troca do login e do perfil deve ser atômica.
create function private.sync_login() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.email is null or new.email !~ '^[a-z0-9_]{3,24}@internal[.]invalid$' then
   raise exception 'Login inválido';
 end if;
 update public.profiles set username=split_part(new.email,'@',1),
 display_name=coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'),''),display_name)
 where id=new.id;
 return new;
end $$;
revoke all on function private.sync_login() from public, anon, authenticated;
create trigger sync_login after update of email on auth.users
 for each row when (new.email is distinct from old.email) execute function private.sync_login();

create table public.account_recovery (
 user_id uuid primary key references auth.users(id) on delete cascade,
 email text unique,
 pending text,
 verify_hash text unique,
 verify_until timestamptz,
 reset_hash text unique,
 reset_until timestamptz,
 verify_sent timestamptz not null default '-infinity',
 reset_sent timestamptz not null default '-infinity'
);
alter table public.account_recovery enable row level security;
revoke all on public.account_recovery from public, anon, authenticated;
grant select,insert,update,delete on public.account_recovery to service_role;
