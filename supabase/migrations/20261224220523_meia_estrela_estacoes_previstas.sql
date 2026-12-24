alter table public.user_station_status
  drop constraint user_station_status_rating_check,
  add constraint user_station_status_rating_check check (rating between 0 and 5 and mod(rating, 0.5) = 0);
alter table public.user_line_review
  drop constraint user_line_review_rating_check,
  add constraint user_line_review_rating_check check (rating between 0 and 5 and mod(rating, 0.5) = 0);

-- Keep ownership checks and require an existing station, even via the Data API.
alter policy own_insert on public.user_station_status
  with check (user_id = (select auth.uid()) and exists (
    select from public.stations s where s.id = station_id and not s.planned
  ));
alter policy own_update on public.user_station_status
  with check (user_id = (select auth.uid()) and exists (
    select from public.stations s where s.id = station_id and not s.planned
  ));
