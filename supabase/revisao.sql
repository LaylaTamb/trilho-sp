-- Consultas de leitura para o SQL Editor do projeto Metro.
select l.id as linha,l.name as cor,l.color as hex,l.type,l.operator,l.management,l.fleet,
 sl.order_on_line as ordem,s.id,s.name,s.neighborhood,s.lat,s.lng,
 sl.planned as trecho_previsto,s.planned as estacao_prevista,
 s.estimated as local_estimado,s.opened_year,s.restroom,s.restroom_location,
 s.structure,s.track_count,s.platform_count,s.platform_length_m,s.facilities_scope,
 s.heritage_listed,s.heritage_details,s.last_renovation_year,s.renovation_details,s.notes
from public.station_lines sl
join public.stations s on sl.station_id=s.id
join public.lines l on l.id=sl.line_id
order by s.estimated desc, sl.planned desc,l.id,sl.order_on_line;

-- Resumo das conexões. Estações compartilhadas têm um só ID.
select s.id,s.name,array_agg(sl.line_id order by sl.line_id) as linhas
from public.stations s join public.station_lines sl on s.id=sl.station_id
group by s.id having count(*)>1 order by s.name;

-- Exemplos para adaptar antes de retirar os comentários.
-- Banheiro: inside, outside, both, available (lado desconhecido), none ou NULL.
-- Estrutura: underground, elevated, ground, mixed, semi_underground, semi_elevated.
-- Gestão operacional: public, private, mixed. NULL indica dado ainda não pesquisado.
-- update public.stations set restroom='both', restroom_location='Local confirmado' where id='sp400';
-- update public.stations set structure='ground',track_count=2,platform_count=1,platform_length_m=120 where id='sp400';
-- update public.stations set heritage_listed=true,heritage_details='Edifício protegido',last_renovation_year=2025,renovation_details='Descrição' where id='sp400';
-- update public.stations set lat=...,lng=...,estimated=false,notes='Fonte e data' where id='sp300';
-- begin;
-- update public.stations set planned=false,opened_year=2027 where id='sp300';
-- update public.station_lines set planned=false where station_id='sp300' and line_id=6;
-- commit;
-- Para inserir em uma linha, abra espaço na ordem na mesma transação.
-- begin;
-- update public.station_lines set order_on_line=order_on_line+1 where line_id=6 and order_on_line>=4;
-- insert into public.stations(id,name,lat,lng,neighborhood,planned,estimated)
-- values ('sp400','Nome',-23.50,-46.60,'Bairro',true,true);
-- insert into public.station_lines(station_id,line_id,order_on_line,planned) values ('sp400',6,4,true);
-- commit;
