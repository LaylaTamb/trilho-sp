"use client";
import { Avatar } from "./avatar";
import { Groups } from "./groups";
import { Users } from "lucide-react";
import dynamic from "next/dynamic";
import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { StationDetails } from "./station-facts";
import { Fleets } from "./fleets";
import {
  Map as MapIcon,
  List,
  TramFront,
  User,
  Search,
  X,
  ChevronRight,
  ArrowLeft,
  SlidersHorizontal,
  ArrowUpRight,
  Star,
  Check,
  LogOut,
  Route,
  Sun,
  Moon,
  TrainFront,
} from "lucide-react";
import snapshot from "../data/network.json";
import {
  db,
  Network,
  Line,
  Station,
  Person,
  Review,
  Stat,
  average,
  pct,
  progress,
  openNetwork,
  openVisits,
  norm,
  lineName,
} from "./data";
import { Login, Editor, Profile, Terms } from "./social";
const RailMap = dynamic(() => import("./map"), { ssr: false });
const tabs = [
  ["mapa", "Mapa", MapIcon],
  ["lista", "Lista", List],
  ["linhas", "Linhas", TramFront],
  ["frotas", "Frotas", TrainFront],
  ["grupos", "Grupos", Users],
  ["perfil", "Perfil", User],
] as const;
function useFriendMap(who: string, username: string, tick: number) {
  const [state, set] = useState<{
    owner: string;
    username: string;
    reviews: Review[] | null;
    error: string;
  }>();
  useEffect(() => {
    if (!username || !who) {
      set(undefined);
      return;
    }
    let live = true;
    async function load() {
      const { data: friend, error } = await db
        .from("profiles")
        .select("id")
        .eq("username", username)
        .maybeSingle();
      if (error) throw error;
      if (friend && friend.id !== who) {
        // A RLS mostra apenas relações do usuário conectado.
        const { data: relation, error: readError } = await db
          .from("friendships")
          .select("user_id,friend_id")
          .eq("status", "accepted")
          .or("user_id.eq." + friend.id + ",friend_id.eq." + friend.id)
          .maybeSingle();
        if (readError) throw readError;
        if (relation && [relation.user_id, relation.friend_id].includes(who)) {
          const { data, error } = await db
            .from("user_station_status")
            .select("station_id,visited,rating,comment")
            .eq("user_id", friend.id);
          if (error) throw error;
          if (live) set({ owner: who, username, reviews: data, error: "" });
          return;
        }
      }
      if (live)
        set({
          owner: who,
          username,
          reviews: null,
          error: "Mapa disponível apenas para amizades confirmadas.",
        });
    }
    load().catch(() => {
      if (live)
        set({
          owner: who,
          username,
          reviews: null,
          error: "Não foi possível carregar o mapa. Confira sua conexão.",
        });
    });
    return () => {
      live = false;
    };
  }, [who, username, tick]);
  return state?.owner === who && state.username === username ? state : null;
}
export default function Home() {
  const [light, setLight] = useState(false);
  useEffect(() => {
    setLight(document.documentElement.dataset.theme === "light");
  }, []);
  function toggleTheme() {
    const theme = light ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", light ? "#11151a" : "#ffffff");
    setLight(!light);
    try {
      localStorage.setItem("trilho-theme", theme);
    } catch {}
  }
  const [net, setNet] = useState<Network>(snapshot),
    [who, setWho] = useState(""),
    [path, setPath] = useState("mapa"),
    [person, setPerson] = useState<Person | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]),
    [mine, setMine] = useState<Review[]>([]),
    [stats, setStats] = useState<Record<number, Stat>>({});
  const [q, setQ] = useState(""),
    [filter, setFilter] = useState(0),
    [status, setStatus] = useState(""),
    [open, setOpen] = useState<Station | Line | null>(null),
    [login, setLogin] = useState(false),
    [error, setError] = useState(""),
    [tick, bump] = useState(0);
  const refresh = useCallback(() => bump((v) => v + 1), []);
  const origin = useRef<{ path: string; station: string; y: number } | null>(
    null,
  );
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator)
      navigator.serviceWorker
        .register("/sw.js")
        .then(() => navigator.serviceWorker.ready)
        .then((r) => {
          const send = () =>
            r.active?.postMessage(
              performance
                .getEntriesByType("resource")
                .map((entry) => entry.name)
                .filter((name) =>
                  name.startsWith(location.origin + "/_next/static/"),
                ),
            );
          if (document.readyState === "complete") send();
          else addEventListener("load", send, { once: true });
        })
        .catch(() => {});
    const change = () => {
      const next = location.hash.slice(1) || "mapa";
      setPath(next);
      if (origin.current) {
        if (next === "estacao/" + origin.current.station) {
          window.scrollTo(0, 0);
          return;
        }
        const from = origin.current;
        origin.current = null;
        if (next === from.path) {
          requestAnimationFrame(() => window.scrollTo(0, from.y));
          return;
        }
      }
      setOpen(null);
      setLogin(false);
      setQ("");
      setFilter(0);
      setStatus("");
      window.scrollTo(0, 0);
    };
    change();
    addEventListener("hashchange", change);
    const { data } = db.auth.onAuthStateChange((_, session) =>
      setWho(session?.user.id || ""),
    );
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setLogin(false);
        setOpen(null);
      }
    }
    addEventListener("keydown", escape);
    addEventListener("online", refresh);
    return () => {
      data.subscription.unsubscribe();
      removeEventListener("hashchange", change);
      removeEventListener("keydown", escape);
      removeEventListener("online", refresh);
    };
  }, [refresh]);
  useEffect(() => {
    let live = true;
    Promise.all([
      db.from("stations").select("*"),
      db.from("lines").select("*").order("id"),
      db.from("station_lines").select("*").order("order_on_line"),
      db.from("line_stats").select("*"),
    ]).then(([s, l, x, r]) => {
      if (!live) return;
      if (!s.data?.length || !l.data?.length || !x.data?.length || !r.data) {
        setError("Rede local • toque para reconectar");
        return;
      }
      setNet({
        stations: s.data as Station[],
        lines: l.data as Line[],
        links: x.data as Network["links"],
      });
      setStats(Object.fromEntries(r.data.map((row) => [row.line_id, row])));
      setError("");
    });
    return () => {
      live = false;
    };
  }, [tick]);
  useEffect(() => {
    setPerson(null);
    setReviews([]);
    setMine([]);
  }, [who]);
  useEffect(() => {
    if (!who) return;
    let live = true;
    Promise.all([
      db.from("profiles").select("*").eq("id", who).single(),
      db.from("user_station_status").select("*").eq("user_id", who),
      db.from("user_line_review").select("*").eq("user_id", who),
    ]).then(([p, s, r]) => {
      if (!live) return;
      if (!p.data || !s.data || !r.data) {
        setError("Falha ao carregar perfil • tentar novamente");
        return;
      }
      setPerson(p.data as Person);
      setReviews(s.data as Review[]);
      setMine(r.data as Review[]);
    });
    return () => {
      live = false;
    };
  }, [who, tick]);
  const opened = useMemo(() => openNetwork(net), [net]);
  const [tab, id] = path.split("/");
  const friendName = tab === "mapa" && id ? id : "";
  const friend = useFriendMap(who, friendName, tick);
  const activeReviews = friendName ? friend?.reviews : reviews;
  const selectedReview = friend?.reviews?.find(
    (r) => r.station_id === open?.id,
  );
  const visited = useMemo(
    () =>
      openVisits(
        opened,
        new Set(
          (activeReviews ?? [])
            .filter((r) => r.visited)
            .map((r) => r.station_id!),
        ),
      ),
    [activeReviews, opened],
  );

  const { stations, lines, links } = net;
  const station = stations.find((s) => s.id === id);
  const matches = stations.filter(
    (s) =>
      (!filter ||
        links.some((x) => x.line_id === filter && x.station_id === s.id)) &&
      (!status ||
        (!s.planned &&
          visited.has(s.id) === (status === "sim") &&
          (!filter ||
            opened.links.some(
              (x) => x.line_id === filter && x.station_id === s.id,
            )))) &&
      norm(s.name + " " + s.neighborhood).includes(norm(q.trim())),
  );
  const percent = pct(visited.size, opened.stations.length);
  const selector = (
    <label className="select">
      <SlidersHorizontal size={17} />
      <select
        aria-label="Filtrar linha"
        value={filter}
        onChange={(e) => setFilter(+e.target.value)}
      >
        <option value={0}>Todas as linhas</option>
        {lines.map((l) => (
          <option key={l.id} value={l.id}>
            {lineName(l)}
          </option>
        ))}
      </select>
    </label>
  );
  const search = (
    <div className="search">
      <Search size={20} />
      <input
        type="search"
        placeholder="Buscar estação ou bairro"
        aria-label="Buscar estação ou bairro"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
    </div>
  );
  const row = (s: Station, planned = s.planned) => (
    <button
      key={s.id}
      className="station"
      disabled={s.planned || planned}
      onClick={() => {
        setOpen(s);
        if (tab === "mapa") setQ("");
      }}
    >
      <span className={!planned && visited.has(s.id) ? "ball hit" : "ball"}>
        {!planned && visited.has(s.id) && <Check size={12} />}
      </span>
      <span>
        {s.name}
        {(s.planned || planned) && (
          <small>{s.planned ? "Prevista" : "Conexão prevista"}</small>
        )}
      </span>
      {!s.planned && !planned && <ChevronRight size={16} />}
    </button>
  );
  function edit(item: Station | Line) {
    return (
      <Editor
        key={typeof item.id + item.id + who}
        {...{ net, who, item, refresh, tick }}
        login={() => setLogin(true)}
        own={
          typeof item.id === "number"
            ? mine.find((r) => r.line_id === item.id)
            : reviews.find((r) => r.station_id === item.id)
        }
        suspended={tab === "estacao"}
        onDetails={() => {
          if (typeof item.id !== "string") return;
          origin.current = { path, station: item.id, y: window.scrollY };
          location.hash = "estacao/" + item.id;
        }}
      />
    );
  }
  return (
    <>
      <header>
        <a href="#mapa" className="logo">
          <img src="/mark.svg" alt="" width="38" />
          Trilho<span>SP</span>
        </a>
        <nav>
          {tabs.map(([key, label, Icon]) => (
            <a
              key={key}
              href={"#" + key}
              className={tab === key ? "active" : ""}
            >
              <Icon size={19} />
              {label}
            </a>
          ))}
        </nav>
        <div className="actions">
          <button
            className="theme-button"
            title={light ? "Ativar modo escuro" : "Ativar modo claro"}
            onClick={toggleTheme}
          >
            {light ? <Moon size={19} /> : <Sun size={19} />}
          </button>
          {person ? (
            <div className="flex gap-3 items-center">
              <a className="account" href="#perfil">
                <Avatar p={person} size={32} />
                <span>@{person.username}</span>
              </a>
              <button
                title="Sair"
                onClick={() => db.auth.signOut({ scope: "local" })}
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <button className="primary" onClick={() => setLogin(true)}>
              <User size={18} />
              Entrar
            </button>
          )}
        </div>
      </header>
      {error && (
        <button className="notice" onClick={refresh}>
          {error}
        </button>
      )}
      {friendName && !friend?.reviews ? (
        <main className="panel block friend-unavailable">
          <p role="status">
            {!who
              ? "Entre para ver o mapa de uma amizade."
              : friend?.error || "Carregando mapa…"}
          </p>
          {friend?.error && (
            <button className="link" onClick={refresh}>
              Tentar novamente
            </button>
          )}
          <a href="#perfil" className="link">
            Voltar ao perfil
          </a>
        </main>
      ) : tab === "mapa" ? (
        <main className="stage">
          <RailMap
            net={net}
            visited={visited}
            filter={filter}
            select={setOpen}
          />
          <aside>
            {friendName && (
              <div className="friend-map panel">
                <a
                  className="link"
                  href="#perfil"
                  aria-label="Voltar aos amigos"
                >
                  <ArrowLeft size={20} />
                </a>
                <div>
                  <strong>Mapa de @{friendName}</strong>
                  <small>
                    Somente leitura · {visited.size} de {opened.stations.length}{" "}
                    estações
                  </small>
                </div>
                <a href="#mapa" className="link">
                  Meu mapa
                </a>
              </div>
            )}
            {search}
            {q ? (
              <div className="panel results">
                {matches.map((s) =>
                  row(
                    s,
                    s.planned ||
                      (!!filter &&
                        !opened.links.some(
                          (x) => x.station_id === s.id && x.line_id === filter,
                        )),
                  ),
                )}
                {!matches.length && <p>Nenhuma estação encontrada.</p>}
              </div>
            ) : (
              <>
                <div className="panel journey">
                  <div className="flex items-center gap-2">
                    <Route size={17} />
                    <b className="eyebrow">
                      {friendName ? "Progresso" : "Meu progresso"}
                    </b>
                    <a
                      title="Ver perfil"
                      href={friendName ? "#perfil/" + friendName : "#perfil"}
                    >
                      <ArrowUpRight size={20} />
                    </a>
                  </div>
                  <div className="numbers">
                    <strong>{visited.size}</strong>
                    <span>de {opened.stations.length} estações</span>
                    <b>{percent}%</b>
                  </div>
                  <progress value={visited.size} max={opened.stations.length} />
                  <div className="foot">
                    {
                      opened.lines.filter(
                        (l) => progress(opened.links, visited, l.id) > 0,
                      ).length
                    }{" "}
                    de {opened.lines.length} linhas exploradas
                  </div>
                </div>
                {selector}
              </>
            )}
          </aside>
          <div className="legend">
            <span>
              <i className="ball hit" />
              Visitada
            </span>
            <span>
              <i className="ball" />
              Não visitada
            </span>
            <span>
              <i className="dash" />
              Prevista
            </span>
          </div>
        </main>
      ) : (
        <main
          className={
            ["lista", "linhas", "frotas", "grupos"].includes(tab)
              ? "page wide"
              : "page"
          }
        >
          {tab === "grupos" ? (
            who ? (
              <Groups key={who} me={who} net={opened} />
            ) : (
              <section className="panel block">
                <h1>Grupos</h1>
                <p>
                  Entre para criar grupos, aceitar convites e comparar suas
                  visitas com as de outras pessoas.
                </p>
                <button className="primary" onClick={() => setLogin(true)}>
                  Entrar ou criar conta
                </button>
              </section>
            )
          ) : tab === "lista" ? (
            <>
              <div className="eyebrow">Rede de São Paulo</div>
              <h1>
                Estações <em>{opened.stations.length}</em>
              </h1>
              <div className="filters">
                {search}
                {selector}
                <label className="select">
                  <select
                    aria-label="Visitas"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                  >
                    <option value="">Todas as visitas</option>
                    <option value="sim">Visitadas</option>
                    <option value="nao">Não visitadas</option>
                  </select>
                </label>
              </div>
              {!matches.length && <p>Nenhuma estação encontrada.</p>}
              <div className="station-groups">
                {lines
                  .filter((l) => !filter || l.id === filter)
                  .map((l) => {
                    const list = links.filter(
                      (x) =>
                        x.line_id === l.id &&
                        (!status || !x.planned) &&
                        matches.some((s) => s.id === x.station_id),
                    );
                    const n = progress(opened.links, visited, l.id);
                    return (
                      !!list.length && (
                        <section key={l.id} className="panel block">
                          <h2>
                            <i
                              className="tag"
                              style={n ? { background: l.color } : undefined}
                            >
                              {l.id}
                            </i>
                            {l.name}
                            <small>
                              {n} /{" "}
                              {
                                opened.links.filter((x) => x.line_id === l.id)
                                  .length
                              }
                            </small>
                          </h2>
                          <div className="station-grid">
                            {list.map((x) =>
                              row(
                                stations.find((s) => s.id === x.station_id)!,
                                x.planned,
                              ),
                            )}
                          </div>
                        </section>
                      )
                    );
                  })}
              </div>
            </>
          ) : tab === "linhas" ? (
            <>
              <div className="eyebrow">Avaliações da comunidade</div>
              <h1>Ranking de linhas</h1>
              <div className="rank-grid">
                {[...lines]
                  .sort(
                    (a, b) =>
                      (stats[b.id]?.average ?? -1) -
                      (stats[a.id]?.average ?? -1),
                  )
                  .map((l, i) => (
                    <button
                      className="panel ranking"
                      key={l.id}
                      onClick={() => setOpen(l)}
                    >
                      <em>{String(i + 1).padStart(2, "0")}</em>
                      <i
                        className="tag"
                        style={
                          progress(opened.links, visited, l.id)
                            ? { background: l.color }
                            : undefined
                        }
                      >
                        {l.id}
                      </i>
                      <span>
                        {lineName(l)}
                        <small>{l.operator}</small>
                      </span>
                      <span className="ml-auto text-right">
                        <Star size={16} /> {average(stats[l.id])}
                        <small>
                          {stats[l.id]?.votes || 0}{" "}
                          {stats[l.id]?.votes === 1 ? "voto" : "votos"}
                        </small>
                      </span>
                      <ChevronRight size={18} />
                    </button>
                  ))}
              </div>
            </>
          ) : tab === "frotas" ? (
            <Fleets lines={lines} />
          ) : tab === "estacao" && station ? (
            <>
              <button
                className="back"
                onClick={() => {
                  if (origin.current) history.back();
                  else location.hash = "lista";
                }}
              >
                <ArrowLeft size={18} /> Voltar
              </button>
              <section className="panel block">
                {station.planned ? (
                  <>
                    <h1>{station.name}</h1>
                    <p>
                      Estação prevista. As visitas e avaliações estarão
                      disponíveis após a inauguração.
                    </p>
                  </>
                ) : (
                  <StationDetails
                    key={station.id}
                    station={station}
                    net={net}
                  />
                )}
              </section>
            </>
          ) : (
            <>
              <Profile
                {...{ person, net: opened, visited, tick, refresh }}
                username={id}
                login={() => setLogin(true)}
              />
              <footer>
                <strong>Trilho SP</strong> ·{" "}
                <a href="#perfil/fallayffell">@fallayffell</a>
                <p>
                  Dados do{" "}
                  <a href="https://centrodametropole.fflch.usp.br/pt-br/node/17668">
                    CEM/USP
                  </a>
                  , do{" "}
                  <a href="https://www.metro.sp.gov.br/pt_BR/sua-viagem/linhas-estacoes/">
                    Metrô
                  </a>
                  , da <a href="https://www.cptm.sp.gov.br/">CPTM</a> e das
                  concessionárias. Mapa ©{" "}
                  <a href="https://www.openstreetmap.org/copyright">
                    colaboradores do OpenStreetMap
                  </a>{" "}
                  com Leaflet.
                </p>
                <Terms />
              </footer>
            </>
          )}
        </main>
      )}
      {(open || login) && (
        <div
          className={tab === "estacao" && !login ? "hidden" : "veil"}
          onClick={(e) => {
            if (e.currentTarget === e.target)
              login ? setLogin(false) : setOpen(null);
          }}
        >
          <section className="panel modal" role="dialog" aria-modal="true">
            <button
              className="close"
              aria-label="Fechar"
              onClick={() => (login ? setLogin(false) : setOpen(null))}
            >
              <X />
            </button>
            {login ? (
              <Login close={() => setLogin(false)} />
            ) : friendName ? (
              open &&
              friend?.reviews &&
              typeof open.id === "string" && (
                <>
                  <p className="eyebrow">Mapa de @{friendName}</p>
                  <h1>{open.name}</h1>
                  <p>{selectedReview?.visited ? "Visitada" : "Não visitada"}</p>
                  {selectedReview?.rating != null && (
                    <p>
                      ★ {String(selectedReview.rating).replace(".", ",")} / 5
                    </p>
                  )}
                  {selectedReview?.comment && (
                    <blockquote className="my-4">
                      {selectedReview.comment}
                    </blockquote>
                  )}
                  <button
                    className="link mt-4"
                    onClick={() => {
                      origin.current = {
                        path,
                        station: String(open.id),
                        y: window.scrollY,
                      };
                      location.hash = "estacao/" + open.id;
                    }}
                  >
                    Detalhes
                  </button>
                </>
              )
            ) : (
              open && edit(open)
            )}
          </section>
        </div>
      )}
    </>
  );
}
