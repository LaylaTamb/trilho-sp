create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create table public.profiles (
 id uuid primary key references auth.users on delete cascade,
 username text unique not null check(username ~ '^[a-z0-9_]{3,24}$'),
 display_name text not null check(length(trim(display_name)) between 1 and 48)
);
create function private.profile_signup() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.email is null or new.email !~ '^[a-z0-9_]{3,24}@internal[.]invalid$' then raise exception 'Usuário inválido'; end if;
 insert into public.profiles values(new.id,split_part(new.email,'@',1),coalesce(nullif(trim(new.raw_user_meta_data->>'display_name'),''),split_part(new.email,'@',1)));
 return new;
end $$;
create trigger new_profile after insert on auth.users for each row execute function private.profile_signup();

create table public.lines(id int primary key,name text not null,color text not null check(color ~ '^#[A-Fa-f0-9]{6}$'),type text not null check(type in ('metro','trem','monotrilho')),operator text not null);
create table public.stations(id text primary key,name text not null,lat double precision not null check(lat between -90 and 90),lng double precision not null check(lng between -180 and 180),neighborhood text not null,opened_year int,notes text,estimated boolean not null default false,planned boolean not null default false);
create table public.station_lines(station_id text references public.stations on delete cascade,line_id int references public.lines on delete cascade,order_on_line int not null,planned boolean not null default false, primary key(station_id,line_id),unique(line_id,order_on_line) deferrable initially deferred);
create table public.user_station_status(user_id uuid references public.profiles on delete cascade,station_id text references public.stations on delete cascade,visited boolean not null default false,rating numeric check(rating between 0 and 5 and rating=trunc(rating)),comment text check(length(comment)<=320),updated_at timestamptz not null default now(),primary key(user_id,station_id));
create table public.user_line_review(user_id uuid references public.profiles on delete cascade,line_id int references public.lines on delete cascade,rating numeric not null check(rating between 0 and 5 and rating=trunc(rating)),comment text check(length(comment)<=320),updated_at timestamptz not null default now(),primary key(user_id,line_id));
create table public.friendships(user_id uuid references public.profiles on delete cascade,friend_id uuid references public.profiles on delete cascade,status text not null default 'pending' check(status in ('pending','accepted')),created_at timestamptz not null default now(),primary key(user_id,friend_id),check(user_id<>friend_id));
create unique index one_friendship on public.friendships(least(user_id,friend_id),greatest(user_id,friend_id));
create index on public.friendships(friend_id);
create index on public.user_station_status(station_id,updated_at desc);
create index on public.user_line_review(line_id,updated_at desc);
create table public.user_achievements(user_id uuid references public.profiles on delete cascade,achievement_code text,earned_at timestamptz not null default now(),primary key(user_id,achievement_code));

do $$ declare t text; begin
 foreach t in array array['profiles','stations','lines','station_lines','user_station_status','user_line_review','user_achievements','friendships'] loop
 execute format('alter table public.%I enable row level security',t);
 execute format('revoke all on public.%I from public,anon,authenticated',t);
 if t <> 'friendships' then
 execute format('grant select on public.%I to anon,authenticated',t);
 execute format('create policy readable on public.%I for select using(true)',t);
 end if;
 end loop;
end $$;
grant update(display_name) on public.profiles to authenticated;
create policy edit_name on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
grant select,insert(user_id,friend_id),update(status) on public.friendships to authenticated;
create policy participants on public.friendships for select to authenticated using((select auth.uid()) in (user_id,friend_id));
create policy send on public.friendships for insert to authenticated with check(user_id=(select auth.uid()) and status='pending');
create policy accept on public.friendships for update to authenticated using(friend_id=(select auth.uid()) and status='pending') with check(friend_id=(select auth.uid()) and status='accepted');

create function private.award(u uuid) returns void language plpgsql security definer set search_path='' as $$
declare v text[]; n int; total int; friends int;
begin
 perform pg_advisory_xact_lock(hashtextextended(u::text,0));
 select coalesce(array_agg(station_id),'{}') into v from public.user_station_status where user_id=u and visited;
 n:=cardinality(v);
 select count(*) into total from public.stations;
 select count(*) into friends from public.friendships where u in (user_id,friend_id) and status='accepted';
 insert into public.user_achievements(user_id,achievement_code)
 with completed as (select line_id from public.station_lines group by line_id having bool_and(station_id=any(v))),
 edges as ((select id from public.stations order by lat,id limit 1) union (select id from public.stations order by lat desc,id limit 1) union (select id from public.stations order by lng,id limit 1) union (select id from public.stations order by lng desc,id limit 1)),
 hubs as (select station_id from public.station_lines group by station_id having count(*)>1)
 select u,code from (values
 ('half',total>0 and n*2>=total),('all',total>0 and n=total),
 ('master',exists(select from public.lines) and not exists(select id from public.lines except select line_id from completed)),
 ('hubs',exists(select from hubs) and not exists(select from hubs where not station_id=any(v))),
 ('edges',total>0 and not exists(select from edges where not id=any(v))),
 ('friend',friends>=1),('club',friends>=5),
 ('critic',(select count(*) from public.user_station_status where user_id=u and comment ~ '[^[:space:]]')>=10),
 ('opinion',exists(select from public.lines) and not exists(select id from public.lines except select line_id from public.user_line_review where user_id=u))
 ) criteria(code,ok) where ok
 union all select u,'n'||i from unnest(array[1,10,25,50,100]) i where n>=i
 union all select u,'line'||line_id from completed
 on conflict do nothing;
end $$;
create function private.changed() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='friendships' then
 perform private.award(least(new.user_id,new.friend_id));
 perform private.award(greatest(new.user_id,new.friend_id));
 else perform private.award(new.user_id); end if;
 return new;
end $$;
create trigger accepted after update of status on public.friendships for each row when(new.status='accepted') execute function private.changed();
create function private.stamp() returns trigger language plpgsql set search_path='' as $$
begin new.updated_at:=now(); return new; end $$;
do $$ declare t text; begin
 foreach t in array array['user_station_status','user_line_review'] loop
 execute format('grant insert,update,delete on public.%I to authenticated',t);
 execute format('create policy own_insert on public.%I for insert to authenticated with check(user_id=(select auth.uid()))',t);
 execute format('create policy own_update on public.%I for update to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()))',t);
 execute format('create policy own_delete on public.%I for delete to authenticated using(user_id=(select auth.uid()))',t);
 execute format('create trigger stamp before insert or update on public.%I for each row execute function private.stamp()',t);
 execute format('create trigger award after insert or update on public.%I for each row execute function private.changed()',t);
 end loop;
end $$;
revoke execute on all functions in schema private from public,anon,authenticated;
create view public.line_stats with(security_invoker=true) as select line_id,avg(rating) as average,count(*) as votes from public.user_line_review group by line_id;
create view public.station_stats with(security_invoker=true) as select station_id,avg(rating) as average,count(rating) as votes from public.user_station_status group by station_id;
create view public.progress with(security_invoker=true) as select user_id,count(*) as visits from public.user_station_status where visited group by user_id;
grant select on public.line_stats,public.station_stats,public.progress to anon,authenticated;

