create or replace view public.progress with(security_invoker=true) as
 select user_id,count(*) as visits
 from public.user_station_status r join public.stations s on s.id=r.station_id
 where r.visited and not s.planned group by user_id;

create or replace function private.award(u uuid) returns void language plpgsql security definer set search_path='' as $$
declare v text[]; n int; total int; friends int;
begin
 perform pg_advisory_xact_lock(hashtextextended(u::text,0));
 select coalesce(array_agg(station_id),'{}') into v from public.user_station_status where user_id=u and visited and station_id in (select id from public.stations where not planned);
 n:=cardinality(v);
 select count(*) into total from public.stations where not planned;
 select count(*) into friends from public.friendships where u in (user_id,friend_id) and status='accepted';
 insert into public.user_achievements(user_id,achievement_code)
 with opened as (select id,lat,lng from public.stations where not planned),
 active_links as (
   select station_id,line_id from public.station_lines
   where not planned and station_id in (select id from opened)
 ),
 completed as (select line_id from active_links group by line_id having bool_and(station_id=any(v))),
 edges as ((select id from opened order by lat,id limit 1) union (select id from opened order by lat desc,id limit 1) union (select id from opened order by lng,id limit 1) union (select id from opened order by lng desc,id limit 1)),
 hubs as (select station_id from active_links group by station_id having count(*)>1)
 select u,code from (values
 ('half',total>0 and n*2>=total),('all',total>0 and n=total),
 ('master',exists(select from active_links) and not exists(select line_id from active_links except select line_id from completed)),
 ('hubs',exists(select from hubs) and not exists(select from hubs where not station_id=any(v))),
 ('edges',total>0 and not exists(select from edges where not id=any(v))),
 ('friend',friends>=1),('club',friends>=5),
 ('critic',(select count(*) from public.user_station_status where user_id=u and station_id in (select id from opened) and comment ~ '[^[:space:]]')>=10),
 ('opinion',exists(select from public.lines) and not exists(select id from public.lines except select line_id from public.user_line_review where user_id=u))
 ) criteria(code,ok) where ok
 union all select u,'n'||i from unnest(array[1,10,25,50,100]) i where n>=i
 union all select u,'line'||line_id from completed
 on conflict do nothing;
end $$;

-- Conceder os novos selos sem remover conquistas anteriores.
do $$
declare u uuid;
begin
 for u in select distinct user_id from public.user_station_status order by user_id loop
   perform private.award(u);
 end loop;
end $$;
