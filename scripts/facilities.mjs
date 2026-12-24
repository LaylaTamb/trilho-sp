// Dados parciais. Consulte FONTES.md antes de alterar um grupo de estações.
export const fleets = {
  1: "E (Milênio), I, J e L",
  2: "E (Milênio)",
  3: "G, H e K",
  4: "Hyundai Rotem",
  5: "Frota P · CAF",
  6: "Alstom Metropolis",
  7: "Série 9500",
  8: "Série 8900 · Alstom",
  9: "Série 8900 · Alstom",
  10: "Série 8500",
  11: "Série 9000",
  12: "Série 2070",
  13: "Série 2500",
  15: "Frota M",
  17: "BYD SkyRail",
};
export const management = (id) =>
  [1, 2, 3, 10, 11, 12, 13, 15, 17].includes(id) ? "public" : "private";

const details = {};
function set(ids, fields) {
  for (const id of ids) {
    const key = "sp" + id;
    details[key] = { ...details[key], ...fields };
  }
}
// Ano da estação cadastrada. Interligações mais recentes não substituem o ano original.
set([303, 304, 305, 306, 307, 315, 316, 317, 318, 319, 320], {
  opened_year: 2026,
});
set([312], { opened_year: 2025 });
set([136], { opened_year: 1978 });
set([146], { opened_year: 1980 });
set([22], { opened_year: 2019 });

function layout(ids, structure, platform_count) {
  set(ids, { structure, ...(platform_count ? { platform_count } : {}) });
}
layout(
  [86, 87, 90, 91, 92, 93, 121, 125, 126, 134, 135, 97, 62, 61, 130, 129],
  "underground",
  2,
);
layout([144, 157, 122, 118, 117, 127], "underground", 1);
layout([120], "underground", 2);
layout([124], "underground", 4);
layout([136], "underground", 6);
layout([131, 140], "underground", 3);
layout([159], "semi_underground", 2);
layout([153, 154, 155, 156, 158, 99, 146, 176, 18, 319], "elevated", 2);
layout([96], "semi_elevated", 1);
layout([148], "elevated", 3);
layout([174, 173, 172, 171, 170, 167, 163, 152], "ground", 1);
layout([71, 164], "ground", 3);
layout(
  [53, 58, 59, 60, 128, 52, 51, 6, 303, 304, 305, 306, 307],
  "underground",
);
layout([162, 22], "mixed");
layout([315, 316, 317, 318, 320], "elevated", 1);
set([128, 60], { platform_count: 2, platform_length_m: 136 });
set([63], { platform_count: 2 });
set([93, 140], { facilities_scope: "Linha 1" });
set([99, 127, 122], { facilities_scope: "Linha 2" });
set([71, 131, 148, 164, 176], { facilities_scope: "Linha 3" });
set([128], { facilities_scope: "Linha 4" });
set([18], { facilities_scope: "Linha 17" });
const silver = [168, 169, 103, 105, 106, 108, 107, 110, 111, 112];
layout(silver, "elevated", 1);
set(
  silver.filter((id) => id !== 111),
  { track_count: 2, platform_length_m: 90 },
);
set([162], { facilities_scope: "Linhas 2 e 15" });
set([22], { facilities_scope: "Linhas 5 e 17" });
set([140], {
  heritage_listed: true,
  heritage_details: "Edifício ferroviário da Estação da Luz",
});
set([138], {
  heritage_listed: true,
  heritage_details: "Edifício da Estação Júlio Prestes",
});
set([27], {
  last_renovation_year: 2025,
  renovation_details: "Reconstrução da estação",
});

function wc(ids, restroom, restroom_location) {
  set(ids, { restroom, ...(restroom_location ? { restroom_location } : {}) });
}
wc(
  [2, 3, 4, 5, 11, 15, 16, 17, 20, 21, 24, 25, 88, 89, 93],
  "available",
  "Linha 5 · sanitário acessível",
);
wc([86], "outside", "Terminal rodoviário");
wc([87, 124, 98, 146], "outside");
wc([121, 120, 153, 61, 176, 148], "outside", "Terminal de ônibus");
wc([154], "outside", "Terminal rodoviário · desembarque e mezanino");
wc(
  [174, 173, 172, 170, 167, 164, 163],
  "outside",
  "Terminais de ônibus norte e sul",
);
wc([171], "outside", "Terminal de ônibus norte");
wc([71], "outside", "Área livre e terminal rodoviário");
wc([135, 99, 136, ...silver], "inside");
wc([140, 62], "inside", "Mezanino");
wc([117, 118], "available", "Mezanino leste");
wc([122], "inside", "Interligação com a Linha 5");
wc([127], "inside", "Corredor de transferência entre as linhas 2 e 4");
wc([162], "inside", "Transferência entre as linhas 2 e 15");
wc(
  [18, 320],
  "both",
  "Linha 17 · mezanino na área paga e paraciclos na área livre",
);
wc([315, 316, 22, 317, 318, 319], "outside", "Linha 17 · junto aos paraciclos");
export { details };
