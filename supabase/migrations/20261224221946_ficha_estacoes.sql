alter table public.lines
  add column management text check (management in ('public','private','mixed')),
  add column fleet text check (length(trim(fleet)) between 1 and 240);

alter table public.stations
  add column restroom text check (restroom in ('inside','outside','both','available','none')),
  add column restroom_location text,
  add column structure text check (structure in ('underground','elevated','ground','mixed','semi_underground','semi_elevated')),
  add column track_count smallint check (track_count > 0),
  add column platform_count smallint check (platform_count > 0),
  add column platform_length_m numeric(6,2) check (platform_length_m > 0),
  add column heritage_listed boolean,
  add column heritage_details text,
  add column last_renovation_year smallint check (last_renovation_year between 1800 and 2200),
  add column renovation_details text,
  add column facilities_scope text,
  add constraint restroom_location_valid check (restroom_location is null or (restroom is not null and restroom <> 'none'));

comment on column public.lines.management is 'Gestão da operação, não a propriedade da infraestrutura.';
comment on column public.lines.fleet is 'Frotas ou séries documentadas na linha. A alocação pode variar.';
comment on column public.stations.restroom is 'inside = dentro da catraca, outside = fora, both = ambos, available = existe mas lado desconhecido, none = ausente, NULL = sem informação';
comment on column public.stations.facilities_scope is 'Indicar a linha ou parte do complexo a que as medidas se referem quando necessário.';
comment on column public.stations.heritage_listed is 'NULL = desconhecido, false = sem tombamento confirmado por pesquisa, true = tombado.';

