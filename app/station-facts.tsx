import {
  CalendarDays,
  Toilet,
  TramFront,
  Landmark,
  Construction,
  Layers,
  Star,
  Signpost,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import {
  db,
  average,
  type Stat,
  lineName,
  type Station,
  type Network,
} from "./data";

const kinds: Record<string, string> = {
  metro: "Metrô",
  trem: "Trem",
  monotrilho: "Monotrilho",
};
const management: Record<string, string> = {
  public: "Pública",
  private: "Privada",
  mixed: "Mista",
};
const structures: Record<string, string> = {
  underground: "Subterrânea",
  ground: "Nível do solo",
  elevated: "Elevada",
  mixed: "Mista",
  semi_underground: "Semienterrada",
  semi_elevated: "Semielevada",
};
const restrooms: Record<string, string> = {
  inside: "Dentro da catraca",
  outside: "Fora da catraca",
  both: "Dentro e fora da catraca",
  available: "Sim · lado da catraca não informado",
  none: "Sem banheiro público",
};
function Fact({
  icon: Icon,
  title,
  value,
  info,
}: {
  icon: LucideIcon;
  title: string;
  value?: string | number | null;
  info?: string | null;
}) {
  return (
    <div>
      <dt>
        <Icon size={17} aria-hidden />
        {title}
      </dt>
      <dd>
        {value ?? <span className="missing">Não informado</span>}
        {info && <small>{info}</small>}
      </dd>
    </div>
  );
}
export function StationDetails({
  station,
  net,
}: {
  station: Station;
  net: Network;
}) {
  const [stat, setStat] = useState<Stat>();
  useEffect(() => {
    let active = true;
    db.from("station_stats")
      .select("average,votes")
      .eq("station_id", station.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (active && !error) setStat(data ?? { average: null, votes: 0 });
      });
    return () => {
      active = false;
    };
  }, [station.id]);
  return (
    <>
      <div className="eyebrow">Estação</div>
      <h1>{station.name}</h1>
      <p>Bairro · {station.neighborhood}</p>
      {station.estimated && <small>Localização estimada • em revisão</small>}
      {stat && (
        <div className="flex items-center gap-2 my-4">
          <Star size={18} className="accent" />
          <b>{average(stat)}</b> · {stat.votes}{" "}
          {stat.votes === 1 ? "avaliação" : "avaliações"}
        </div>
      )}
      <StationFacts station={station} net={net} />
    </>
  );
}
function StationFacts({ station: s, net }: { station: Station; net: Network }) {
  const services = net.lines
    .flatMap((line) => {
      const link = net.links.find(
        (x) => x.station_id === s.id && x.line_id === line.id,
      );
      return link ? [{ line, planned: link.planned }] : [];
    })
    .sort((a, b) => Number(a.planned) - Number(b.planned));
  return (
    <section className="station-facts">
      <h2>Linhas e operação</h2>
      {services.map(({ line, planned }) => (
        <section className="service-row" key={line.id}>
          <h3>
            <TramFront size={18} />
            {lineName(line)}
            {planned && <small>Conexão prevista</small>}
          </h3>
          <dl>
            <div>
              <dt>Tipo</dt>
              <dd>{kinds[line.type] ?? line.type}</dd>
            </div>
            <div>
              <dt>Operadora</dt>
              <dd>{line.operator}</dd>
            </div>
            <div>
              <dt>Gestão</dt>
              <dd>{management[line.management ?? ""] ?? "Não informada"}</dd>
            </div>
            <div>
              <dt>Frota de trens</dt>
              <dd>{line.fleet ?? "Não informada"}</dd>
            </div>
          </dl>
        </section>
      ))}
      <small>Frotas de referência. Os trens em circulação podem variar.</small>
      <h2>Dados da estação</h2>
      {s.facilities_scope && (
        <p className="scope">Estrutura e plataformas · {s.facilities_scope}</p>
      )}
      <dl className="facilities">
        <Fact
          title="Banheiro"
          icon={Toilet}
          value={restrooms[s.restroom ?? ""]}
          info={s.restroom_location}
        />
        <Fact
          title="Ano de inauguração"
          icon={CalendarDays}
          value={s.opened_year}
        />
        <Fact
          title="Estrutura"
          icon={Layers}
          value={structures[s.structure ?? ""]}
        />

        <Fact
          title="Número de plataformas"
          icon={Signpost}
          value={s.platform_count}
        />
        <Fact
          title="Patrimônio histórico"
          icon={Landmark}
          value={
            s.heritage_listed == null
              ? null
              : s.heritage_listed
                ? "Tombado"
                : "Não tombado"
          }
          info={s.heritage_details}
        />
        <Fact
          title="Última reforma ou modernização"
          icon={Construction}
          value={s.last_renovation_year ?? s.renovation_details}
          info={s.last_renovation_year ? s.renovation_details : null}
        />
      </dl>
    </section>
  );
}
