import { readFileSync } from "node:fs";
import { join } from "node:path";
import { create, type Font } from "fontkit";
import { pct } from "../../percent";
import type { stationStats } from "../../station-stats";

// Traçar os glifos antes de passar o SVG ao next/og preserva as duas fontes locais.
const fonts = {
  display: (
    create(
      readFileSync(
        join(
          process.cwd(),
          "node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
        ),
      ),
    ) as Font
  ).getVariation({ wght: 700 }),
  body: (
    create(
      readFileSync(
        join(
          process.cwd(),
          "node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
        ),
      ),
    ) as Font
  ).getVariation({ wght: 700 }),
};
type Options = {
  face?: keyof typeof fonts;
  align?: "end" | "middle";
  spacing?: number;
  max?: number;
  color?: string;
};
function write(
  value: string,
  x: number,
  y: number,
  size: number,
  {
    face = "body",
    align,
    spacing = 0,
    max = Infinity,
    color = "#f7f8f5",
  }: Options = {},
) {
  if (!value) return "";
  const font = fonts[face];
  const run = font.layout(value);
  const gap = (spacing * font.unitsPerEm) / size;
  const width = run.advanceWidth + gap * (run.glyphs.length - 1);
  const scale = Math.min(size / font.unitsPerEm, max / width);
  let cursor = align === "end" ? -width : align === "middle" ? -width / 2 : 0;
  const paths = run.glyphs
    .map((glyph, i) => {
      const pos = run.positions[i];
      const d = glyph.path.toSVG();
      const path = d
        ? '<path transform="translate(' +
          (cursor + pos.xOffset) +
          " " +
          pos.yOffset +
          ')" d="' +
          d +
          '"/>'
        : "";
      cursor += pos.xAdvance + gap;
      return path;
    })
    .join("");
  return (
    '<g fill="' +
    color +
    '" transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    scale +
    " " +
    -scale +
    ')">' +
    paths +
    "</g>"
  );
}
type Details = ReturnType<typeof stationStats> & {
  username: string;
  badges: number;
  line?: { id: number; name: string; color: string };
  station?: string;
};
export function poster({
  username,
  badges,
  line,
  station,
  visits,
  total,
  count,
  bins,
  mean,
}: Details) {
  const badgeColor =
    line && /^#[0-9a-f]{6}$/i.test(line.color) ? line.color : "none";
  const percent = pct(visits, total);
  const numWidth =
    fonts.display.layout(percent).advanceWidth / fonts.display.unitsPerEm;
  const fontSize = Math.min(192, 447 / numWidth);
  const percentText =
    write(percent, 52, 410, fontSize, { face: "display" }) +
    write("%", 60 + numWidth * fontSize, 410, 104, {
      face: "display",
      color: "#beff62",
    });
  const end = 72 + (936 * visits) / Math.max(total, 1);
  const peak = Math.max(1, ...bins);
  const chart =
    [0, 0.33, 0.66, 1]
      .map(
        (d) =>
          '<path d="M64 ' +
          (1225 - 324 * d) +
          'H1016" stroke="#232b2d" stroke-width="2" stroke-dasharray="5 8"/>',
      )
      .join("") +
    bins
      .map((n, i) => {
        const x = 102 + 87.5 * i,
          bar = n ? Math.max(9, (n * 324) / peak) : 5;
        return (
          write(String(n), x, 1208 - bar, 32, {
            face: "display",
            align: "middle",
            color: n ? "#f7f8f5" : "#aab5b6",
          }) +
          '<rect x="' +
          (x - 27) +
          '" y="' +
          (1225 - bar) +
          '" width="54" height="' +
          bar +
          '" rx="' +
          Math.min(bar / 2, 9) +
          '" fill="' +
          (n ? "#beff62" : "#445155") +
          '"/>' +
          write(String(i / 2).replace(".", ","), x, 1280, 32, {
            align: "middle",
            color: "#aab5b6",
          })
        );
      })
      .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs>
<linearGradient id="sky" x2="1" y2="1"><stop stop-color="#111618"/><stop offset="1" stop-color="#1b2626"/></linearGradient>

<linearGradient id="glass" x2=".3" y2="1"><stop stop-color="#273739"/><stop offset="1" stop-color="#10181c"/></linearGradient>
<linearGradient id="bridge"><stop stop-color="#12191b" stop-opacity="0"/><stop offset=".39" stop-color="#13191b"/><stop offset="1" stop-color="#182225"/></linearGradient>
<pattern id="windows" width="14" height="19" patternUnits="userSpaceOnUse"><rect x="3" y="4" width="6" height="9" fill="#162222" opacity=".42"/></pattern>
<pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0H6" stroke="#132024" opacity=".4" stroke-width="2"/></pattern>
<clipPath id="art"><rect x="455" y="126" width="625" height="456"/></clipPath>
<mask id="soft"><linearGradient id="alpha"><stop stop-color="white" stop-opacity="0"/><stop offset=".29" stop-color="white"/></linearGradient><rect x="455" y="110" width="625" height="480" fill="url(#alpha)"/></mask>
<g id="car">
<path d="M0 0H160V141H0Z" fill="#acbfbd"/>
<path d="M0 11H160V86H0Z" fill="#1c3031"/>
<path d="M0 115H160V128H0Z" fill="#aaf44d"/>
<path d="M0 131H160V141H0Z" fill="#3c5453"/>
<g fill="#79908d" stroke="#263f40" stroke-width="2">
<rect x="7" y="11" width="47" height="124" rx="3"/>
<rect x="106" y="11" width="47" height="124" rx="3"/>
</g>
<path d="M30 11V134M129 11V134" stroke="#263f40" stroke-width="2"/>
<g fill="#102123"><rect x="11" y="24" width="15" height="54" rx="4"/><rect x="35" y="24" width="15" height="54" rx="4"/><rect x="110" y="24" width="15" height="54" rx="4"/><rect x="134" y="24" width="15" height="54" rx="4"/></g>
<path d="M62 21H97V76H62Z" fill="#486563"/><path d="M62 63L90 21H97V41L74 76H62Z" fill="#89ada3" opacity=".36"/>
</g>
</defs>
<rect width="1080" height="1920" fill="#101416"/>
<g id="hero" transform="translate(0 95)">
<rect y="-124" width="1080" height="774" fill="url(#sky)"/>
<g transform="translate(64 53)">
<rect width="68" height="68" rx="18" fill="#beff62"/>
<path d="M10 43H22L37 18H57M11 53H28L43 28H57" stroke="#101416" stroke-width="6" fill="none"/>
<circle cx="17" cy="20" r="6" fill="#101416"/>
${write("Trilho SP", 88, 52, 52, { face: "display", spacing: -2.5 })}
</g>
${write("@" + username, 1016, 100, 35, { align: "end", max: 605 })}
<g clip-path="url(#art)" mask="url(#soft)">
<circle cx="855" cy="333" r="173" fill="#bcf866"/>
<circle cx="855" cy="333" r="173" fill="url(#hatch)" opacity=".26"/>
<g fill="#a0c978" stroke="#a0c978" stroke-width="2">
<path d="M700 342V259H720V236H733V260H752V290H789V249H812V222H826V292H853V263H871V209H902V302H928V250H955V216H977V235H993V184H1010V316H1042V345Z"/>
</g>
<path id="town" fill="#46605a" d="M475 469V397H525V355H572V312H620V337H657V263H692V324H707V280H744V250H781V327H820V296H850V259H884V243H929V264H971V294H995V246H1034V180H1064V207H1090V469Z"/>
<path fill="url(#windows)" d="M475 469V397H525V355H572V312H620V337H657V263H692V324H707V280H744V250H781V327H820V296H850V259H884V243H929V264H971V294H995V246H1034V180H1064V207H1090V469Z"/>
<path d="M658 265V251H668V235H681V251H691V265M737 271L755 189L776 271M746 225H765M741 246H770M751 207H760M711 305V230M716 304V215" fill="none" stroke="#46605a" stroke-width="4"/>
<path d="M756 208V154M675 240V191M1038 195V153" stroke="#46605a" stroke-width="3"/>
<path d="M871 249V199H882V181H890V168H905V181H913V199H924V248Z" fill="#354c46"/>
<path d="M898 172V124" stroke="#354c46" stroke-width="3"/>
<path d="M556 456V378H585V356H618V387H654V333H690V386H794V340H911V300H982V335H1100V510Z" fill="#233437"/>
<g transform="translate(0 5)">
<path d="M469 567L1100 308V398L675 590H469Z" fill="url(#bridge)"/>
<path d="M595 587L1100 383V418L670 596M860 488V609H900V477M1020 402V597H1048V402" fill="#263839"/>
<path d="M554 577L1100 365M490 568L1100 319" stroke="#829994" stroke-width="5"/>
<path d="M568 583L1100 377" stroke="#beff62" stroke-width="3"/>
<path d="M580 595L1100 390" stroke="#080f11" stroke-width="7"/>
<path d="M760 508L1100 363V305L757 415Z" fill="#0b1315"/>
<path d="M659 315Q664 295 688 289L1008 206L1105 195L1098 226L805 330Z" fill="#b3c9c5"/>
<path d="M715 298L1030 209M754 302L1069 212" stroke="#617e77" stroke-width="4"/>
<g transform="matrix(1 -.285 0 1.19 798 311)"><use xlink:href="#car"/></g>
<g transform="matrix(.86 -.245 0 1.07 967 263)"><use xlink:href="#car"/></g>
<path d="M957 267L967 263V415L957 419Z" fill="#152021"/>
<path d="M641 474L663 511L790 517L813 478L789 448Z" fill="#081013"/>
<path d="M671 294Q646 295 637 324L619 427Q617 460 644 481L671 495L781 501Q812 501 814 470L819 351Q820 310 787 304Z" fill="#dbe9e2" stroke="#162224" stroke-width="5"/>
<path d="M664 301Q643 304 637 339L623 430Q623 451 645 459L788 470Q805 469 806 446L810 344Q810 316 786 311Z" fill="#182428"/>
<path d="M656 341L786 351L783 423L643 412Z" fill="url(#glass)"/>
<path d="M656 341L714 346L656 412L643 412ZM737 348L758 349L698 416L677 415Z" fill="#435559"/>
<path d="M709 344L703 416" stroke="#19282b" stroke-width="7"/>
<path d="M665 321L789 331" stroke="#0a1213" stroke-width="20"/>
<g transform="translate(671 326) rotate(4)">${write("SÃO PAULO", 0, 0, 14, { face: "display", color: "#beff62", spacing: 1.6 })}</g>
<path d="M624 411L655 427L773 436L806 425L805 455L777 471L650 462L621 444Z" fill="#b8ff58"/>
<path d="M625 422L655 435L650 450L624 439ZM804 436L776 443L773 458L802 449Z" fill="#f8fff0"/>
<path d="M673 475L756 482" stroke="#59716d" stroke-width="6"/>
<path d="M636 495L716 503M581 519L654 527M528 542L594 552" stroke="#526464" stroke-width="4"/>
</g></g>
${write("REDE EXPLORADA", 64, 232, 28, { color: "#beff62", spacing: 4 })}
${percentText}
${write(visits + " de " + total, 66, 487, 43, { face: "display", spacing: -1 })}
${write("estações visitadas", 66, 535, 35, { color: "#aab5b6" })}
<path d="M72 601H1008" stroke="#394649" stroke-width="14" stroke-linecap="round"/>
<path d="M72 601H${end}" stroke="#beff62" stroke-width="14" stroke-linecap="round"/>
<circle cx="${end}" cy="601" r="15" fill="#111617" stroke="#beff62" stroke-width="8"/>
</g>
<g id="stats" transform="translate(0 151)">
${write("Estações por nota", 64, 751, 52, { face: "display", spacing: -2 })}
${write(count === 1 ? "1 avaliação" : count + " avaliações", 66, 807, 34, { color: "#aab5b6" })}
${write("MINHA MÉDIA", 1016, 730, 27, { align: "end", color: "#aab5b6", spacing: 2.5 })}
<path transform="translate(779 753) scale(1.13)" d="M25 1L32 17L50 19L37 32L41 50L25 41L9 50L13 32L0 19L18 17Z" fill="#beff62"/>
${write(mean, 1016, 809, 79, { face: "display", align: "end", spacing: -2 })}
${chart}
</g>
<g transform="translate(0 305)">
<path d="M64 1184H1016" stroke="#435054" stroke-dasharray="10 10" stroke-width="2"/>
<g transform="translate(-534 0)"><g transform="translate(600 1234)" fill="none" stroke="#beff62" stroke-width="5" stroke-linecap="round">
<rect x="3" y="1" width="61" height="63" rx="13"/><path d="M4 40H63M25 11H42M18 65L10 76M49 65L57 76M17 52H20M47 52H50"/></g>
${write("Linha favorita", 700, 1259, 30, { color: "#aab5b6" })}
<rect x="701" y="1276" width="44" height="44" rx="9" fill="${badgeColor}"/>
${write(line ? String(line.id) : "", 723, 1310, 34, { face: "display", align: "middle", max: 40 })}
${write(line?.name ?? "—", line ? 762 : 700, 1312, 46, { face: "display", max: 250 })}
</g>
<path d="M508 1230V1318" stroke="#364143" stroke-width="2"/>
<g transform="translate(498 0)"><g transform="translate(65 1230)" stroke="#beff62" stroke-width="5" fill="none" stroke-linejoin="round">
<path d="M18 45L8 77L26 68L36 81L43 53M54 45L64 77L46 68L36 81"/>
<circle cx="36" cy="29" r="28" fill="#101416"/>
<path d="M36 12L41 23L54 25L44 34L46 46L36 40L25 46L27 34L18 25L31 23Z" fill="#beff62" stroke="none"/>
</g>
${write("Selos conquistados", 167, 1259, 30, { color: "#aab5b6" })}
${write(String(badges), 166, 1311, 52, { face: "display" })}
</g>
<g transform="translate(66 1387)" stroke="#beff62" stroke-width="5" fill="none">
<path d="M36 81C30 73 4 48 4 31A32 32 0 0 1 68 31C68 48 42 73 36 81Z"/>
<circle cx="36" cy="31" r="12"/></g>
${write("Estação favorita", 167, 1414, 30, { color: "#aab5b6" })}
${write(station ?? "—", 165, 1470, 50, { face: "display", spacing: -1, max: 850 })}
</g>
</svg>`;
}
