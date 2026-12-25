alter table public.profiles
 add column avatar_animal text not null default 'cat' check (avatar_animal in ('cat','rabbit','dog','bear','fox','panda')),
 add column avatar_fur text not null default '#363844' check (avatar_fur ~ '^#[0-9a-fA-F]{6}$'),
 add column avatar_bg text not null default '#bafa56' check (avatar_bg ~ '^#[0-9a-fA-F]{6}$');
grant update(avatar_animal, avatar_fur, avatar_bg) on public.profiles to authenticated;

create table public.rail_groups (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references public.profiles on delete cascade,
 name text not null check (length(btrim(name)) between 1 and 36 and name ~ '[^[:space:]]'),
 symbol smallint not null check (symbol between 0 and 5),
 created_at timestamptz not null default now()
);
create index rail_group_owner on public.rail_groups(owner_id);
create table public.group_members (
 group_id uuid references public.rail_groups on delete cascade,
 user_id uuid references public.profiles on delete cascade,
 status text not null default 'pending' check (status in ('pending','accepted')),
 joined_at timestamptz,
 invited_at timestamptz not null default now(),
 primary key(group_id,user_id)
);
create index group_members_user on public.group_members(user_id);
alter table public.rail_groups enable row level security;
alter table public.group_members enable row level security;
revoke all on public.rail_groups, public.group_members from public, anon, authenticated;
grant select,insert(name,symbol) on public.rail_groups to authenticated;
grant select,insert(group_id,user_id),update(status),delete on public.group_members to authenticated;

-- Consulta somente o vínculo do solicitante, evitando recursão entre as políticas.
create function private.my_group_status(g uuid) returns text
language sql stable security definer set search_path='' as $$
 select status from public.group_members where group_id=g and user_id=(select auth.uid())
$$;
revoke all on function private.my_group_status(uuid) from public, anon;
grant execute on function private.my_group_status(uuid) to authenticated;
create policy groups_read on public.rail_groups for select to authenticated
 using (owner_id=(select auth.uid()) or private.my_group_status(id) is not null);
create policy groups_create on public.rail_groups for insert to authenticated
 with check (owner_id=(select auth.uid()));
create policy members_read on public.group_members for select to authenticated
 using (user_id=(select auth.uid())
 or (status='accepted' and private.my_group_status(group_id)='accepted')
 or exists (select from public.rail_groups g where g.id=group_id and g.owner_id=(select auth.uid())));
create policy members_invite on public.group_members for insert to authenticated
 with check (user_id<>(select auth.uid()) and status='pending'
 and exists (select from public.rail_groups g where g.id=group_id and g.owner_id=(select auth.uid())));
create policy members_accept on public.group_members for update to authenticated
 using (user_id=(select auth.uid()) and status='pending')
 with check(user_id=(select auth.uid()) and status='accepted');
create policy members_remove on public.group_members for delete to authenticated
 using(user_id=(select auth.uid())
 or exists (select from public.rail_groups g where g.id=group_id and g.owner_id=(select auth.uid())));

create view public.group_visits with(security_invoker=true) as
 select r.user_id,array_agg(r.station_id) as station_ids
 from public.user_station_status r join public.stations s on s.id=r.station_id
 where r.visited and not s.planned group by r.user_id;
revoke all on public.group_visits from public,anon,authenticated;
grant select on public.group_visits to authenticated;

create function private.record_group_join() returns trigger
language plpgsql set search_path='' as $$
begin
 new.joined_at:=clock_timestamp();
 return new;
end $$;
create trigger group_join before update of status on public.group_members
 for each row when (new.status='accepted') execute function private.record_group_join();

-- Antes da cascata, o primeiro a aceitar assume o grupo. Sem sucessor a FK remove o grupo.
create function private.pass_groups() returns trigger
language plpgsql security definer set search_path='' as $$
declare g uuid; successor uuid;
begin
 for g in select id from public.rail_groups where owner_id=old.id order by id for update loop
  select user_id into successor from public.group_members
   where group_id=g and status='accepted' and user_id<>old.id
   order by joined_at,user_id limit 1 for update;
  if found then
   update public.rail_groups set owner_id=successor where id=g;
   delete from public.group_members where group_id=g and user_id=successor;
  end if;
 end loop;
 return old;
end $$;
revoke all on function private.record_group_join(), private.pass_groups() from public,anon,authenticated;
create trigger pass_groups before delete on public.profiles for each row execute function private.pass_groups();
