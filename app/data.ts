import { createClient } from "@supabase/supabase-js";
import { url, key } from "./config";
export const db = createClient(url, key);
export type Line = {
  id: number;
  name: string;
  color: string;
  operator: string;
  type: string;
  management: string | null;
  fleet: string | null;
};
export type Station = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  neighborhood: string;
  opened_year?: number | null;
  restroom: string | null;
  restroom_location: string | null;
  structure: string | null;
  track_count: number | null;
  platform_count: number | null;
  platform_length_m: number | null;
  heritage_listed: boolean | null;
  heritage_details: string | null;
  last_renovation_year: number | null;
  renovation_details: string | null;
  facilities_scope: string | null;
  estimated: boolean;
  planned: boolean;
  notes: string | null;
};
export type Link = {
  station_id: string;
  line_id: number;
  order_on_line: number;
  planned: boolean;
};
export type Network = { stations: Station[]; lines: Line[]; links: Link[] };
export function openNetwork(net: Network): Network {
  const stations = net.stations.filter((s) => !s.planned);
  const ids = new Set(stations.map((s) => s.id));
  const links = net.links.filter(
    (link) => !link.planned && ids.has(link.station_id),
  );
  const lines = net.lines.filter((line) =>
    links.some((x) => x.line_id === line.id),
  );
  return { stations, links, lines };
}
export function openVisits(net: Network, visited: Set<string>) {
  return new Set(
    net.stations
      .filter((s) => !s.planned && visited.has(s.id))
      .map((s) => s.id),
  );
}
export type Review = {
  visited?: boolean;
  rating: number | null;
  comment: string | null;
  station_id?: string;
  line_id?: number;
};
export type Person = {
  avatar_animal: import("./avatar").Animal;
  avatar_bg: string;
  avatar_fur: string;
  favorite_line_id: number | null;
  favorite_station_id: string | null;
  id: string;
  username: string;
  display_name: string;
};
export type Stat = { average: number | null; votes: number };
export const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export { pct } from "./percent";
export const lineName = (l: Line) => "Linha " + l.id + " – " + l.name;
export const average = (s?: Stat) =>
  s?.average == null ? "—" : Number(s.average).toFixed(1).replace(".", ",");
export const progress = (links: Link[], visits: Set<string>, id: number) =>
  links.filter((x) => x.line_id === id && visits.has(x.station_id)).length;
export const catalog = (lines: Line[]) => [
  ["n1", "Primeiro Embarque", "Visite uma estação", "↗"],
  ...["10", "25", "50", "100"].map((n) => [
    "n" + n,
    n + " estações",
    "Visite " + n + " estações",
    n,
  ]),
  ["half", "Metade do Caminho", "Visite metade da rede", "◐"],
  ["all", "Rede Completa", "Visite toda a rede", "◎"],
  ["master", "Dono dos Trilhos", "Complete todas as linhas", "♛"],
  ["hubs", "Mestre das Baldeações", "Visite todas as conexões", "⇄"],
  ["edges", "Explorador de Bordas", "Chegue aos quatro extremos", "✧"],
  ["friend", "Primeiro Amigo", "Faça uma amizade", "♡"],
  ["club", "Clube do Metrô", "Faça cinco amizades", "5+"],
  ["critic", "Crítico de Trilhos", "Comente em dez estações", "“”"],
  ["opinion", "Opinião Formada", "Avalie todas as linhas", "★"],
  ...lines.map((l) => [
    "line" + l.id,
    "Linha Completa • " + l.name,
    "Visite toda a linha " + l.id,
    "" + l.id,
    l.color,
  ]),
];
