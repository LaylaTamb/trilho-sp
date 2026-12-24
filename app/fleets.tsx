import { useState } from "react";
import { SlidersHorizontal, Expand, X } from "lucide-react";
import { type Line, lineName } from "./data";
import photos from "../data/credits.json";

type Fleet = {
  id: keyof typeof photos;
  name: string;
  model: string;
  lines: number[];
  cars: number;
  text: string;
  alt: string;
  historic?: boolean;
};
const catalog: Fleet[] = [
  {
    id: "J",
    name: "Frota J",
    model: "Consórcio BTT",
    lines: [1, 2],
    cars: 6,
    text: "O J46 da foto era o A46. Na reforma de 26 trens da primeira geração do Metrô, os veículos mantiveram a numeração e ganharam a letra J.",
    alt: "Trem J46 com a porta aberta na estação Jabaquara",
  },
  {
    id: "L",
    name: "Frota L",
    model: "Alstom e IESA",
    lines: [1],
    cars: 6,
    text: "Os 22 trens da antiga Frota D passaram por modernização. A foto mostra o L26, que antes circulava com a identificação D26.",
    alt: "Trem L26 na plataforma, com frente azul e prata",
  },
  {
    id: "I",
    name: "Frota I",
    model: "Alstom e Siemens",
    lines: [2],
    cars: 6,
    text: "Os primeiros 25 trens da Frota A foram reformados pelo consórcio Modertren. O código na frente, de I01 a I25, ajuda a distingui-los dos trens J.",
    alt: "Frota I com a identificação I19 na frente",
  },
  {
    id: "G",
    name: "Frota G",
    model: "Alstom Metropolis A96",
    lines: [3],
    cars: 6,
    text: "Os 16 trens chegaram para a Linha 2. As portas largas facilitam a troca de passageiros nas estações movimentadas da Linha 3.",
    alt: "Frente arredondada do trem G, com destino Sacomã no painel",
  },
  {
    id: "H",
    name: "Frota H",
    model: "CAF",
    lines: [3],
    cars: 6,
    text: "A série de 17 trens entrou em operação em 2010. A frente clara e as faixas azuis nas laterais ajudam a reconhecer o modelo.",
    alt: "Composição da CAF chegando a Bresser-Mooca",
  },
  {
    id: "K",
    name: "Frota K",
    model: "Consórcio MTTrens",
    lines: [3],
    cars: 6,
    text: "A modernização dos 25 trens da Cobrasma deu origem à série K. A foto registra o antigo 307 em testes no pátio de Itaquera.",
    alt: "Trem modernizado da Frota K no pátio de Itaquera",
  },
  {
    id: "V",
    name: "Hyundai Rotem · Fase I",
    model: "ViaQuatro",
    lines: [4],
    cars: 6,
    text: "O primeiro lote de 14 trens inaugurou a operação automática da Linha 4 em 2010. Sem cabine de condutor, os passageiros podem ver o túnel pela janela frontal.",
    alt: "Trem amarelo da primeira fase da Linha 4 no túnel",
  },
  {
    id: "W",
    name: "Hyundai Rotem · Fase II",
    model: "ViaQuatro",
    lines: [4],
    cars: 6,
    text: "O segundo lote trouxe mais 15 trens para a expansão da linha. São 29 no total, com passagem livre entre os carros.",
    alt: "Vista interna dos carros interligados da segunda fase da Linha 4",
  },
  {
    id: "P",
    name: "Frota P",
    model: "CAF",
    lines: [5],
    cars: 6,
    text: "Os 26 trens da CAF acompanharam a expansão da Linha 5 em direção a Chácara Klabin. A faixa lilás na lateral acompanha a cor da linha.",
    alt: "Trem com faixa lilás parado na estação Campo Belo",
  },
  {
    id: "U",
    name: "Série 600",
    model: "Alstom Metropolis",
    lines: [6],
    cars: 6,
    text: "Produzida em Taubaté, a série foi projetada para operação automática. O contrato da Linha 6 prevê 22 composições.",
    alt: "Primeiro trem laranja no pátio Morro Grande",
  },
  {
    id: "M",
    name: "Frota M",
    model: "Bombardier Innovia Monorail 300",
    lines: [15],
    cars: 7,
    text: "Cada trem tem 86 metros. Os pneus de borracha rodam sobre uma viga de concreto elevada. O primeiro trecho ligou Vila Prudente a Oratório em 2014.",
    alt: "Monotrilho M01 sobre a viga de concreto",
  },
  {
    id: "N",
    name: "Frota N",
    model: "BYD SkyRail",
    lines: [17],
    cars: 5,
    text: "Com 60,8 metros de comprimento e capacidade para 616 passageiros, o monotrilho atende o aeroporto de Congonhas. A imagem mostra o protótipo.",
    alt: "Protótipo do monotrilho BYD SkyRail da Linha 17",
  },
  {
    id: "A",
    name: "Frota A",
    model: "Budd e Mafersa",
    lines: [1, 2, 3],
    cars: 6,
    historic: true,
    text: "A primeira geração abriu o trecho Jabaquara–Vila Mariana em 1974. Os 51 trens foram divididos em dois projetos de modernização e se tornaram as frotas I e J.",
    alt: "Trens A20 e A43 lado a lado na estação Armênia",
  },
  {
    id: "C",
    name: "Frota C",
    model: "Cobrasma",
    lines: [3],
    cars: 6,
    historic: true,
    text: "Fabricados a partir de 1982 para a linha Leste–Oeste, os trens da Cobrasma receberam a identificação K após a modernização.",
    alt: "Trem 319 da Cobrasma na estação Carrão",
  },
  {
    id: "D",
    name: "Frota D",
    model: "Mafersa",
    lines: [3],
    cars: 6,
    historic: true,
    text: "Contemporânea da Frota C, a série da Mafersa circulou na Linha 3 antes da reforma que deu origem à Frota L.",
    alt: "Fotografia de catálogo da Mafersa de 1982 com a frente de um trem da Frota D",
  },
  {
    id: "E",
    name: "Frota E · Milênio",
    model: "Alstom",
    lines: [1, 2],
    cars: 6,
    historic: true,
    text: "Os 11 trens começaram a circular em 1999. Após o serviço regular, passaram a compor a reserva operacional da Linha 1.",
    alt: "Trem Milênio com a frente azul chegando a Tamanduateí",
  },
  {
    id: "F",
    name: "Frota F",
    model: "Alstom, CAF e Siemens",
    lines: [5],
    cars: 6,
    historic: true,
    text: "O lote original de oito trens atendeu o trecho entre Capão Redondo e Largo Treze a partir de 2002. Em 2026, a série estava fora do serviço regular.",
    alt: "Trem F02 na estação Giovanni Gronchi",
  },
];
function PhotoCredit({ id }: { id: Fleet["id"] }) {
  const photo = photos[id];
  return (
    <small className="photo-credit">
      <a href={photo.url} target="_blank" rel="noreferrer">
        {photo.credit}
      </a>{" "}
      ·{" "}
      {photo.license ? (
        <a href={photo.license} target="_blank" rel="noreferrer">
          {photo.label}
        </a>
      ) : (
        photo.label
      )}
    </small>
  );
}
export function Fleets({ lines }: { lines: Line[] }) {
  const [history, setHistory] = useState(false),
    [line, filter] = useState(0);
  const routes = lines.filter((l) =>
    catalog.some((f) => f.lines.includes(l.id)),
  );
  const matches = catalog.filter((f) => !line || f.lines.includes(line));
  const visible = matches.filter((f) => !!f.historic === history);
  return (
    <section className="fleet">
      <div className="eyebrow">Metrô e monotrilho</div>
      <h1>Frotas de São Paulo</h1>
      <div className="fleet-tools">
        <div className="eras">
          {[false, true].map((past) => (
            <button
              key={String(past)}
              aria-pressed={history === past}
              onClick={() => setHistory(past)}
            >
              {past ? "Históricas" : "Atuais"}{" "}
              <span>{matches.filter((f) => !!f.historic === past).length}</span>
            </button>
          ))}
        </div>
        <label className="select">
          <SlidersHorizontal size={16} />
          <select
            aria-label="Filtrar frotas por linha"
            value={line}
            onChange={(e) => filter(+e.target.value)}
          >
            <option value={0}>Todas as linhas</option>
            {routes.map((l) => (
              <option key={l.id} value={l.id}>
                {lineName(l)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p>
        {history
          ? "Séries modernizadas, em reserva ou fora do serviço regular. As linhas indicam onde circularam."
          : "Linhas de circulação habitual. A operadora pode remanejar trens entre linhas."}
      </p>
      {!visible.length && (
        <div className="panel block">
          <p>
            Nenhuma frota {history ? "histórica" : "atual"} cadastrada para esta
            linha.
          </p>
          <button className="link" onClick={() => filter(0)}>
            Ver todas as linhas
          </button>
        </div>
      )}
      <div className="fleet-grid">
        {visible.map((f) => (
          <section className="panel train" key={f.id}>
            <button
              className="train-photo"
              aria-label={"Ampliar foto de " + f.name}
              onClick={(e) =>
                e.currentTarget.nextElementSibling instanceof
                  HTMLDialogElement &&
                e.currentTarget.nextElementSibling.showModal()
              }
            >
              <img
                alt={f.alt}
                loading="lazy"
                src={"/frotas/" + f.id + ".webp"}
              />
              <span>
                <Expand size={16} />
              </span>
            </button>
            <dialog
              className="photo-view"
              onClick={(e) => {
                if (e.target === e.currentTarget) e.currentTarget.close();
              }}
              aria-label={f.name}
            >
              <form method="dialog">
                <button aria-label="Fechar foto">
                  <X />
                </button>
              </form>
              <img
                loading="lazy"
                alt={f.alt}
                src={"/frotas/" + f.id + ".webp"}
              />
              <p>{f.alt}</p>
              <PhotoCredit id={f.id} />
            </dialog>
            <div className="train-copy">
              <h2>{f.name}</h2>
              <div className="maker">
                {f.model} · {f.cars} carros
              </div>
              <div className="routes">
                {f.lines.map((id) => (
                  <button
                    key={id}
                    onClick={() => {
                      filter(id);
                      window.scrollTo(0, 0);
                    }}
                    className="chip"
                  >
                    {id} · {routes.find((l) => l.id === id)?.name}
                  </button>
                ))}
              </div>
              <p>{f.text}</p>
              <PhotoCredit id={f.id} />
            </div>
          </section>
        ))}
      </div>
      <footer>
        Referências de circulação · dez/2026 ·{" "}
        <a
          href="https://www.metro.sp.gov.br/tecnologia/trens-frota/"
          target="_blank"
          rel="noreferrer"
        >
          Metrô de São Paulo
        </a>{" "}
        ·{" "}
        <a
          href="https://viatrolebus.com.br/2024/04/frota-i-e-g-realocadas-metro-de-sp-faz-mudancas-em-trens/"
          target="_blank"
          rel="noreferrer"
        >
          Remanejamentos
        </a>
        <p>
          Fotos do Wikimedia Commons convertidas para WebP. Toque na imagem para
          ver o enquadramento completo.
        </p>
      </footer>
    </section>
  );
}
