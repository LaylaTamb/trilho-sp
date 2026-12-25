alter table public.profiles
  add column favorite_line_id integer references public.lines(id) on delete set null,
  add column favorite_station_id text references public.stations(id) on delete set null;

create index profiles_favorite_line_idx on public.profiles(favorite_line_id);
create index profiles_favorite_station_idx on public.profiles(favorite_station_id);

-- A política edit_name já restringe UPDATE ao próprio perfil.
grant update(favorite_line_id, favorite_station_id) on public.profiles to authenticated;
create function private.validate_favorites() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  if new.favorite_station_id is distinct from old.favorite_station_id
     and new.favorite_station_id is not null and not exists (
       select 1 from public.stations where id=new.favorite_station_id and not planned
     ) then raise exception 'Estação indisponível'; end if;
  if new.favorite_line_id is distinct from old.favorite_line_id
     and new.favorite_line_id is not null and not exists (
       select 1 from public.station_lines l join public.stations s on s.id=l.station_id
       where l.line_id=new.favorite_line_id and not l.planned and not s.planned
     ) then raise exception 'Linha indisponível'; end if;
  return new;
end $$;
revoke all on function private.validate_favorites() from public, anon, authenticated;
create trigger validate_favorites before update of favorite_line_id, favorite_station_id
on public.profiles for each row execute function private.validate_favorites();
