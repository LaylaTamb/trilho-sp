-- A autorização pertence à conta original, nunca ao nome de usuário.
create schema panel_internal;
revoke all on schema panel_internal from public, anon, authenticated;
grant usage on schema panel_internal to authenticated;

-- Sem privilégios de execução para a API. Somente a função protegida lê o relatório.
create function panel_internal.report(term text, ordering text, page_no integer)
returns jsonb language sql stable security invoker set search_path='' as $$
 with people as (
  select p.username,p.display_name,p.avatar_animal,p.avatar_bg,p.avatar_fur,
         u.created_at,coalesce(v.visits,0) as visits
    from public.profiles p join auth.users u on p.id=u.id
    left join public.progress v on p.id=v.user_id
   where strpos(lower(p.username),lower(term))>0
      or strpos(lower(p.display_name),lower(term))>0
 ), part as (
  select * from people
   order by
     case when ordering='username' then username end,
     case when ordering='visits' then visits end desc,
     case when ordering='oldest' then created_at end,
     created_at desc,username
   limit 20 offset ((page_no::bigint-1)*20)
 )
 select jsonb_build_object(
   'users',count(*),
   'week',count(*) filter(where created_at>=now()-interval '7 days'),
   'month',count(*) filter(where created_at>=now()-interval '30 days'),
   'stations',(select count(*) from public.stations where not planned),
   'visits',(select coalesce(sum(visits),0) from public.progress),
   'ratings',(select count(rating) from public.user_station_status)
           + (select count(rating) from public.user_line_review),
   'groups',(select count(*) from public.rail_groups),
   'matches',(select count(*) from people),
   'rows',coalesce((select jsonb_agg(part) from part),'[]'::jsonb)
 ) from auth.users
$$;
revoke all on function panel_internal.report(text,text,integer) from public, anon, authenticated;

create function panel_internal.authorized_report(term text, ordering text, page_no integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare owner_id constant uuid := '12df485a-46af-4800-88dc-83987571797c';
begin
 if auth.uid() is distinct from owner_id or not exists (
   select 1 from auth.sessions s
    where s.user_id=owner_id and s.id::text=(auth.jwt()->>'session_id')
      and (s.not_after is null or s.not_after>now())
 ) then return null; end if;
 if page_no=0 then return '{"allowed":true}'::jsonb; end if;
 if page_no is null or page_no<1 then return null; end if;
 return panel_internal.report(left(trim(coalesce(term,'')),64),ordering,page_no);
end $$;
revoke all on function panel_internal.authorized_report(text,text,integer) from public, anon, authenticated;
grant execute on function panel_internal.authorized_report(text,text,integer) to authenticated;

create function public.read_admin_panel(term text, ordering text, page_no integer)
returns jsonb language sql stable security invoker set search_path='' as $$
 select panel_internal.authorized_report(term,ordering,page_no)
$$;
revoke all on function public.read_admin_panel(text,text,integer) from public, anon, authenticated;
grant execute on function public.read_admin_panel(text,text,integer) to authenticated;
