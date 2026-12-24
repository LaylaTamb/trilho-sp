import fs from "node:fs";
const rows = JSON.parse(fs.readFileSync("data/cem.json"));
const extras = [
  ["Brasilândia", -23.475, -46.69, "Brasilândia"],
  ["Maristela", -23.481, -46.688, "Brasilândia"],
  ["Itaberaba", -23.49, -46.686, "Freguesia do Ó"],
  ["João Paulo I", -23.497, -46.681, "Freguesia do Ó", true],
  ["Freguesia do Ó", -23.506, -46.681, "Freguesia do Ó", true],
  ["Santa Marina", -23.516, -46.686, "Água Branca", true],
  ["SESC Pompeia", -23.526, -46.68, "Pompeia", true],
  ["Perdizes", -23.534, -46.674, "Perdizes", true],
  ["PUC-Cardoso de Almeida", -23.538, -46.671, "Perdizes"],
  ["FAAP-Pacaembu", -23.545, -46.662, "Higienópolis"],
  ["14 Bis", -23.555, -46.65, "Bela Vista"],
  ["Bela Vista", -23.559, -46.643, "Bela Vista"],
  ["Varginha", -23.768, -46.707, "Grajaú", true],
  ["Boa Esperança", -23.607, -46.459, "Iguatemi"],
  ["Jacu-Pêssego", -23.609, -46.45, "Iguatemi"],
  ["Chucri Zaidan", -23.622, -46.696, "Vila Cordeiro", true],
  ["Vila Cordeiro", -23.62, -46.689, "Vila Cordeiro", true],
  ["Vereador José Diniz", -23.618, -46.675, "Campo Belo", true],
  ["Brooklin Paulista", -23.618, -46.668, "Brooklin", true],
  ["Washington Luís", -23.618, -46.662, "Campo Belo", true],
  ["Aeroporto de Congonhas", -23.626, -46.661, "Campo Belo", true],
  ["Orfanato", -23.581, -46.571, "Vila Prudente"],
  ["Santa Clara", -23.577, -46.562, "Vila Prudente"],
  ["Anália Franco", -23.562, -46.557, "Anália Franco"],
  ["Vila Formosa", -23.559, -46.545, "Vila Formosa"],
  ["Santa Isabel", -23.55, -46.539, "Vila Carrão"],
  ["Guilherme Giorgi", -23.544, -46.534, "Vila Carrão"],
  ["Aricanduva", -23.535, -46.54, "Aricanduva"],
  ["Chácara do Jockey", -23.599, -46.747, "Vila Sônia"],
  ["Taboão da Serra", -23.608, -46.758, "Taboão da Serra"],
  ["Comendador Sant’Anna", -23.663, -46.786, "Capão Redondo"],
  ["Jardim Ângela", -23.678, -46.778, "Jardim Ângela"],
  ["Panamby", -23.624, -46.714, "Panamby"],
  ["Paraisópolis", -23.62, -46.725, "Paraisópolis"],
  ["Américo Maurano", -23.621, -46.654, "Vila Mascote"],
  ["Vila Paulista", -23.625, -46.646, "Vila Paulista"],
];
extras.forEach(
  ([name, lat, lng, d, open], i) =>
    (rows[300 + i] = [null, name, lat, lng, d, null, null, !open]),
);
Object.entries({
  127: "Paulista / Consolação",
  67: "Lapa (7)",
  68: "Lapa (8)",
  146: "Pedro II",
  152: "Bresser-Mooca",
  179: "USP Leste",
  182: "José Bonifácio",
  189: "Antônio Gianetti Neto",
}).forEach(([i, n]) => (rows[i][1] = n));
let lines = [],
  stations = new Map(),
  links = [];
function add(id, name, color, operator, path) {
  lines.push([
    id,
    name,
    "#" + color,
    id >= 15 ? "monotrilho" : id >= 7 ? "trem" : "metro",
    operator,
  ]);
  path.split(" ").forEach((token, k) => {
    let i = parseInt(token),
      [, n, lat, lng, area, year, , planned] = rows[i];
    let district =
      area === area.toUpperCase()
        ? area.toLowerCase().replace(/(^| )\S/g, (x) => x.toUpperCase())
        : area;
    let sid = "sp" + i,
      estimated = i >= 300;
    stations.set(sid, [
      sid,
      n,
      lat,
      lng,
      district,
      year,
      estimated
        ? "Posição aproximada. Conferir bairro, abertura e localização."
        : "CEM/USP 2025 • distrito ou município de referência",
      estimated,
      !!planned,
    ]);
    links.push([sid, id, k + 1, !!planned || token.endsWith("?")]);
  });
}
let m = "Metrô",
  v = "ViaMobilidade",
  c = "CPTM";
add(
  1,
  "Azul",
  "0455A1",
  m,
  "159 158 157 156 155 154 153 144 140 135 136 134 126 125 124 120 121 93 92 91 90 87 86",
);
add(
  2,
  "Verde",
  "007E5E",
  m,
  "61 63 62 127 117 118 124 120 122 96 97 98 99 162 321 322 323 324 325 326 327 170?",
);
add(
  3,
  "Vermelha",
  "EE372F",
  m,
  "71 129 130 131 133 136 146 148 152 163 164 167 170 171 172 173 174 176",
);
add(
  4,
  "Amarela",
  "FFD525",
  "ViaQuatro",
  "140 131 128 127 60 59 58 53 52 51 6 328 329",
);
add(
  5,
  "Lilás",
  "9B3894",
  v,
  "331 330 2 3 4 5 11 15 16 17 20 21 22 24 25 88 89 93 122",
);
add(
  6,
  "Laranja",
  "F58220",
  "Linha Uni",
  "300 301 302 303 304 305 70 306 307 308 309 128? 310 311 126?",
);
add(
  7,
  "Rubi",
  "CA016B",
  "TIC Trens",
  "71 70 67 66 69 50 75 74 76 77 84 85 80 82 83 78 79",
);
add(
  8,
  "Diamante",
  "97A098",
  v,
  "138 71 68 65 49 45 43 42 41 40 39 38 37 36 35 34 33 32 31 29 28 27 26",
);
add(
  9,
  "Esmeralda",
  "00A88E",
  v,
  "43 45 48 47 56 53 54 57 23 19 18 14 13 11 7 8 10 9 1 0 312",
);
add(
  10,
  "Turquesa",
  "007C8F",
  c,
  "71 140 148 151 145 99 100 101 102 104 109 114 113 115 116",
);
add(
  11,
  "Coral",
  "F04E23",
  c,
  "71 140 148 164 176 181 182 183 189 190 193 197 196 199 200 201 202",
);
add(
  12,
  "Safira",
  "1C428F",
  c,
  "148 164 178 179 180 184 185 186 191 192 195 194 197",
);
add(13, "Jade", "00B352", c, "178 187 188");
add(
  15,
  "Prata",
  "A09F9D",
  m,
  "145? 162 168 169 103 105 106 108 107 110 111 112 313 314",
);
add(17, "Ouro", "B88B0D", m, "333 332 18 315 316 22 317 318 320 319 334 335");
import { details, fleets, management } from "./facilities.mjs";
const extraStationFields = [
  "restroom",
  "restroom_location",
  "structure",
  "track_count",
  "platform_count",
  "platform_length_m",
  "heritage_listed",
  "heritage_details",
  "last_renovation_year",
  "renovation_details",
  "facilities_scope",
];
for (const line of lines)
  line.push(management(line[0]), fleets[line[0]] ?? null);
for (const [id, row] of stations) {
  const facts = details[id] || {};
  if (facts.opened_year) row[5] = facts.opened_year;
  row.push(...extraStationFields.map((key) => facts[key] ?? null));
}
const fields = {
  lines: "id name color type operator management fleet",
  stations:
    "id name lat lng neighborhood opened_year notes estimated planned " +
    extraStationFields.join(" "),
  station_lines: "station_id line_id order_on_line planned",
};
let quote = (x) =>
  typeof x === "string" ? "'" + x.replaceAll("'", "''") + "'" : String(x);
let insert = (name, arr) =>
  "insert into public." +
  name +
  "(" +
  fields[name].replaceAll(" ", ",") +
  ") values\n" +
  arr.map((r) => "(" + r.map(quote) + ")").join(",\n") +
  (name === "station_lines"
    ? " on conflict(station_id,line_id)"
    : " on conflict") +
  " do nothing;\n";
fs.mkdirSync("supabase", { recursive: true });
fs.writeFileSync(
  "supabase/seed.sql",
  insert("lines", lines) +
    insert("stations", [...stations.values()]) +
    insert("station_lines", links),
);
console.log(stations.size, links.length);

const objects = (arr, fields) =>
  arr.map((row) =>
    Object.fromEntries(fields.split(" ").map((key, i) => [key, row[i]])),
  );
fs.writeFileSync(
  "data/network.json",
  JSON.stringify({
    stations: objects([...stations.values()], fields.stations),
    lines: objects(lines, fields.lines),
    links: objects(links, fields.station_lines),
  }),
);
