import { useEffect, useState, useRef } from "react";
import {
  Users,
  Mail,
  Plus,
  ChevronRight,
  LockKeyhole,
  TrainFront,
  Route,
  MapPin,
  Ticket,
  TramFront,
  Compass,
  Settings2,
  UserPlus,
  LogOut,
  Crown,
  X,
  Check,
} from "lucide-react";
import {
  db,
  pct,
  progress,
  openVisits,
  type Network,
  type Person,
} from "./data";
import { Avatar } from "./avatar";

const symbols = [TrainFront, Route, MapPin, Ticket, TramFront, Compass];
const colors = [
  "#bafa56",
  "#80c7ff",
  "#fcae72",
  "#c5a2ff",
  "#ff98ad",
  "#78ddd1",
];
type Member = {
  status: "pending" | "accepted";
  user_id: string;
  invited_at: string;
  person: Person;
};
type Group = {
  id: string;
  owner_id: string;
  name: string;
  symbol: number;
  owner: Person;
  members: Member[];
};
type Dialog =
  "create" | "invite" | "inbox" | "manage" | "leave" | "remove" | "detail";
type Visits = Record<string, Set<string>>;
const roster = (g: Group) => [
  g.owner,
  ...g.members.filter((m) => m.status === "accepted").map((m) => m.person),
];
function Badge({ i }: { i: number }) {
  const Icon = symbols[i];
  return (
    <span
      className="badge"
      style={{ "--badge": colors[i] } as React.CSSProperties}
    >
      <Icon size={22} />
    </span>
  );
}
function Identity({ p, me, owner }: { p: Person; me: string; owner?: string }) {
  return (
    <div className="person">
      <Avatar p={p} />
      <div>
        <b>
          {p.display_name}
          {p.id === me && <span className="you">Você</span>}
          {p.id === owner && <Crown size={15} aria-label="Admin" />}
        </b>
        <small>@{p.username}</small>
      </div>
    </div>
  );
}
async function readGroups() {
  const { data, error } = await db
    .from("rail_groups")
    .select(
      "*,owner:profiles!rail_groups_owner_id_fkey(*),members:group_members(user_id,status,invited_at,person:profiles(*))",
    )
    .order("created_at");
  if (error) throw error;
  return data as unknown as Group[];
}
async function readVisits(g: Group) {
  const ids = roster(g).map((p) => p.id);
  const visits: Visits = {};
  for (let i = 0; i < ids.length; i += 80) {
    const part = ids.slice(i, i + 80);
    const { data, error } = await db
      .from("group_visits")
      .select("user_id,station_ids")
      .in("user_id", part);
    if (error) throw error;
    for (const id of part) visits[id] = new Set();
    for (const r of data) visits[r.user_id] = new Set(r.station_ids);
  }
  return visits;
}
export function Groups({ me, net }: { me: string; net: Network }) {
  const [groups, setGroups] = useState<Group[] | null>(null),
    [selected, select] = useState(""),
    [line, filter] = useState(0);
  const [visits, mark] = useState<Visits>({}),
    [modal, show] = useState<Dialog | null>(null),
    [target, focus] = useState(""),
    [symbol, pick] = useState(0);
  const [q, search] = useState(""),
    [people, list] = useState<Person[]>([]),
    [busy, wait] = useState(false),
    [error, fail] = useState(""),
    [note, tell] = useState("");
  const [version, reload] = useState(0),
    [loading, load] = useState(true),
    [searchError, warn] = useState(false);
  const seq = useRef(0);
  const mine =
    groups?.filter(
      (g) =>
        g.owner_id === me ||
        g.members.some((m) => m.user_id === me && m.status === "accepted"),
    ) ?? [];
  const inbox =
    groups?.filter((g) =>
      g.members.some((m) => m.user_id === me && m.status === "pending"),
    ) ?? [];
  const g = mine.find((a) => a.id === selected) ?? mine[0];
  const admin = g?.owner_id === me;
  const members = g ? roster(g) : [],
    pending = g?.members.filter((m) => m.status === "pending") ?? [];
  const person = members.find((p) => p.id === target);
  const open = (m: Dialog | null, id = "") => {
    fail("");
    tell("");
    focus(id);
    search("");
    list([]);
    pick(0);
    show(m);
  };
  const choose = (id: string) => {
    select(id);
    filter(0);
    mark({});
    load(true);
    fail("");
    tell("");
  };
  useEffect(() => {
    const index = ++seq.current;
    let live = true;
    async function fetchAll() {
      try {
        const all = await readGroups();
        if (!live || seq.current !== index) return;
        setGroups(all);
        const joined = all.filter(
          (a) =>
            a.owner_id === me ||
            a.members.some((m) => m.user_id === me && m.status === "accepted"),
        );
        const current = joined.find((a) => a.id === selected) ?? joined[0];
        const next = current ? await readVisits(current) : {};
        if (live && seq.current === index) mark(next);
      } catch {
        if (live && seq.current === index)
          fail("Não foi possível atualizar os grupos. Confira sua conexão.");
      } finally {
        if (live && seq.current === index) load(false);
      }
    }
    fetchAll();
    const update = () => {
      if (document.visibilityState === "visible") fetchAll();
    };
    const timer = setInterval(update, 30000);
    window.addEventListener("focus", update);
    return () => {
      live = false;
      clearInterval(timer);
      window.removeEventListener("focus", update);
    };
  }, [selected, me, version]);
  useEffect(() => {
    if (modal !== "invite" || !admin) return;
    let active = true;
    const timer = setTimeout(async () => {
      let query = db
        .from("profiles")
        .select("*")
        .neq("id", me)
        .order("username")
        .limit(20);
      const term = q.toLowerCase().replace(/[^a-z0-9_]/g, "");
      if (term)
        query = query.ilike(
          "username",
          "%" + term.replaceAll("_", "\\_") + "%",
        );
      const { data, error } = await query;
      if (active) {
        list(data || []);
        warn(!!error);
      }
    }, 180);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [q, me, modal, admin]);
  useEffect(() => {
    if (!note) return;
    const t = setTimeout(() => tell(""), 3500);
    return () => clearTimeout(t);
  }, [note]);
  useEffect(() => {
    document
      .querySelector(".clubs .group.active")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [g?.id]);
  async function mutate(
    work: () => Promise<void>,
    message: string,
    next: Dialog | null = null,
  ) {
    if (busy) return;
    wait(true);
    fail("");
    tell("");
    try {
      await work();
      seq.current++;
      reload((x) => x + 1);
      show(next);
      tell(message);
    } catch {
      fail(
        "Não foi possível concluir. Confira sua conexão ou atualize o grupo.",
      );
      reload((x) => x + 1);
    } finally {
      wait(false);
    }
  }
  function create(name: string) {
    if (!name.trim()) return fail("Digite o nome do grupo.");
    mutate(async () => {
      const { data, error } = await db
        .from("rail_groups")
        .insert({ name: name.trim(), symbol })
        .select("id")
        .single();
      if (error) throw error;
      choose(data.id);
    }, "Grupo criado! Convide outras pessoas.");
  }
  function invite(p: Person) {
    mutate(
      async () => {
        const { error } = await db
          .from("group_members")
          .insert({ group_id: g.id, user_id: p.id });
        if (error) throw error;
        setGroups(
          (old) =>
            old?.map((a) =>
              a.id === g.id
                ? {
                    ...a,
                    members: [
                      ...a.members,
                      {
                        person: p,
                        user_id: p.id,
                        status: "pending",
                        invited_at: "",
                      },
                    ],
                  }
                : a,
            ) ?? [],
        );
      },
      "Convite enviado para @" + p.username,
      "invite",
    );
  }
  function change(
    group: Group,
    id: string,
    action: "accept" | "decline" | "leave" | "remove" | "cancel",
  ) {
    const member = group.members.find((m) => m.user_id === id);
    if (!member) return;
    mutate(
      async () => {
        const table = db.from("group_members");
        const query =
          action === "accept"
            ? table.update({ status: "accepted" })
            : table.delete();
        const { error } = await query
          .eq("group_id", group.id)
          .eq("user_id", id)
          .eq("status", member.status)
          .eq("invited_at", member.invited_at)
          .select("user_id")
          .single();
        if (error) throw error;
        if (action === "accept") choose(group.id);
        if (action === "leave") choose("");
      },
      {
        accept: "Você entrou em " + group.name,
        decline: "Convite recusado",
        leave: "Você saiu do grupo",
        remove: "Participante removido",
        cancel: "Convite cancelado",
      }[action],
    );
  }
  const total = line
    ? net.links.filter((l) => l.line_id === line).length
    : net.stations.length;
  const rows = members
    .map((p) => {
      const set = visits[p.id] ?? new Set<string>();
      return {
        p,
        n: line ? progress(net.links, set, line) : openVisits(net, set).size,
      };
    })
    .sort(
      (a, b) =>
        b.n - a.n || a.p.display_name.localeCompare(b.p.display_name, "pt-BR"),
    );
  const notice = (
    <div role="status">
      {error ? (
        <p>
          {error}{" "}
          <button
            className="link"
            onClick={() => {
              fail("");
              reload((v) => v + 1);
            }}
          >
            Atualizar
          </button>
        </p>
      ) : (
        note && <p className="feedback">{note}</p>
      )}
    </div>
  );
  const title = {
    create: "Criar grupo",
    inbox: "Convites recebidos",
    manage: "Gerenciar grupo",
    invite: "Convidar pessoas",
    detail: "Progresso individual",
    remove: "Remover participante?",
    leave: "Sair do grupo?",
  };
  const candidates = people.filter((p) => !members.some((m) => m.id === p.id));
  return (
    <div className="clubs">
      <div className="top">
        <h1>Grupos</h1>
        <div className="flex">
          <button className="outline" onClick={() => open("inbox")}>
            <Mail size={18} />
            Convites
            {!!inbox.length && <span className="number">{inbox.length}</span>}
          </button>
          <button className="primary" onClick={() => open("create")}>
            <Plus size={18} />
            Criar grupo
          </button>
        </div>
      </div>
      {!modal && notice}
      <div className="grid">
        <div className="club-side">
          <div className="eyebrow">Meus grupos · {mine.length}</div>
          <div className="groups">
            {mine.map((a) => (
              <button
                className={"group " + (a === g ? "active" : "")}
                key={a.id}
                aria-pressed={a === g}
                onClick={() => {
                  if (a !== g) choose(a.id);
                }}
              >
                <Badge i={a.symbol} />
                <div>
                  <b>{a.name}</b>
                  <small>
                    {roster(a).length}{" "}
                    {roster(a).length === 1 ? "pessoa" : "pessoas"}
                    {me === a.owner_id ? " · Admin" : ""}
                  </small>
                </div>
              </button>
            ))}
          </div>
        </div>
        <section>
          {g ? (
            <>
              <div className="hero">
                <img className="art" src="/grupos.svg" alt="" />
                <div className="eyebrow">
                  <LockKeyhole size={14} />
                  Só por convite
                </div>
                <h2>{g.name}</h2>
                <p>
                  {members.length}{" "}
                  {members.length === 1 ? "participante" : "participantes"} ·{" "}
                  {admin ? "Você administra" : "Admin @" + g.owner.username}
                </p>
                <div className="flex">
                  {admin ? (
                    <>
                      <button onClick={() => open("invite")}>
                        <UserPlus size={16} />
                        Convidar
                      </button>
                      <button onClick={() => open("manage")}>
                        <Settings2 size={16} />
                        Gerenciar
                      </button>
                    </>
                  ) : (
                    <button onClick={() => open("leave")}>
                      <LogOut size={16} />
                      Sair do grupo
                    </button>
                  )}
                </div>
              </div>
              <div className="panel">
                <div className="bar">
                  <div>
                    <h2>Progresso do grupo</h2>
                    <p>{total} estações abertas</p>
                  </div>
                  <select
                    aria-label="Comparar por linha"
                    value={line}
                    onChange={(e) => filter(+e.target.value)}
                  >
                    <option value={0}>Toda a rede</option>
                    {net.lines.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.id} – {l.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="row cols">
                  <span>#</span>
                  <span>Participante</span>
                  <span>Estações visitadas</span>
                  <span className="text-right">Total</span>
                </div>
                {loading || members.some((p) => !visits[p.id]) ? (
                  <p className="blank">
                    {error ? "Progresso indisponível" : "Carregando progresso…"}
                  </p>
                ) : (
                  rows.map(({ p, n }) => (
                    <button
                      key={p.id}
                      className={"row " + (p.id === me ? "me" : "")}
                      onClick={() => open("detail", p.id)}
                    >
                      <span className="rank">
                        {rows.findIndex((x) => x.n === n) + 1}
                      </span>
                      <Identity p={p} me={me} owner={g.owner_id} />
                      <div className="meter">
                        <span>
                          {n} de {total}
                        </span>
                        <div className="track">
                          <i style={{ width: (n * 100) / total + "%" }} />
                        </div>
                      </div>
                      <strong className="ratio">{pct(n, total)}%</strong>
                      <ChevronRight size={18} />
                    </button>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="panel blank">
              {loading ? (
                "Carregando grupos…"
              ) : (
                <>
                  <Users className="mx-auto mb-3" />
                  <h2>Seu próximo grupo</h2>
                  <p>
                    Crie um grupo ou aceite um convite para comparar o
                    progresso.
                  </p>
                  <button
                    className="outline full"
                    onClick={() => open("inbox")}
                  >
                    Ver convites
                  </button>
                </>
              )}
            </div>
          )}
        </section>
      </div>

      {modal && (
        <dialog
          aria-labelledby="club-title"
          className="club-dialog"
          ref={(d) => {
            if (d && !d.open) d.showModal();
          }}
          onCancel={(e) => {
            e.preventDefault();
            if (!busy) open(null);
          }}
        >
          <div className="toolbar">
            <h2 id="club-title">{title[modal]}</h2>
            <button
              className="icon"
              aria-label="Fechar"
              disabled={busy}
              onClick={() => open(null)}
            >
              <X size={20} />
            </button>
          </div>
          {notice}
          <fieldset disabled={busy}>
            {modal === "create" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  create(String(new FormData(e.currentTarget).get("name")));
                }}
              >
                <label htmlFor="groupname">Nome do grupo</label>
                <input
                  id="groupname"
                  name="name"
                  required
                  maxLength={36}
                  placeholder="Ex.: Viajantes da Linha Azul"
                />
                <label>Símbolo do grupo</label>
                <div className="options">
                  {symbols.map((_, i) => (
                    <button
                      type="button"
                      key={i}
                      aria-label={
                        [
                          "Trem",
                          "Rota",
                          "Estação",
                          "Bilhete",
                          "Bonde",
                          "Bússola",
                        ][i]
                      }
                      aria-pressed={symbol === i}
                      className={symbol === i ? "chosen" : ""}
                      onClick={() => pick(i)}
                    >
                      <Badge i={i} />
                    </button>
                  ))}
                </div>
                <p className="note">
                  Você administra o grupo. As pessoas entram depois de aceitar
                  seu convite.
                </p>
                <button className="primary full">Criar grupo</button>
              </form>
            )}
            {modal === "inbox" &&
              (!inbox.length ? (
                <p>Você não tem convites pendentes.</p>
              ) : (
                inbox.map((a) => (
                  <div key={a.id} className="inv">
                    <div className="flex">
                      <Badge i={a.symbol} />
                      <div>
                        <h3>{a.name}</h3>
                        <p>De @{a.owner.username}</p>
                      </div>
                    </div>
                    <div className="flex">
                      <button
                        className="outline"
                        onClick={() => change(a, me, "decline")}
                      >
                        Recusar
                      </button>
                      <button
                        className="primary"
                        onClick={() => change(a, me, "accept")}
                      >
                        <Check size={16} />
                        Aceitar
                      </button>
                    </div>
                  </div>
                ))
              ))}
            {modal === "invite" && admin && (
              <>
                <p>
                  {g.name} · {members.length} no grupo
                </p>
                <input
                  aria-label="Buscar pessoa"
                  placeholder="Buscar por @usuário"
                  value={q}
                  onChange={(e) => search(e.target.value)}
                />
                {searchError ? (
                  <p>Falha ao buscar usuários.</p>
                ) : (
                  candidates.map((p) => (
                    <div className="entry flex" key={p.id}>
                      <Identity p={p} me={me} />
                      {pending.some((r) => r.user_id === p.id) ? (
                        <small>Convite enviado</small>
                      ) : (
                        <button className="outline" onClick={() => invite(p)}>
                          Convidar
                        </button>
                      )}
                    </div>
                  ))
                )}
                {!candidates.length && !searchError && (
                  <p>Busque pelo nome de usuário de quem deseja convidar.</p>
                )}
              </>
            )}
            {modal === "manage" && admin && (
              <>
                <p>{g.name}</p>
                <div className="eyebrow">Participantes · {members.length}</div>
                {members.map((p) => (
                  <div key={p.id} className="entry flex">
                    <Identity p={p} me={me} owner={me} />
                    {p.id === me ? (
                      <small>Admin</small>
                    ) : (
                      <button
                        className="red"
                        onClick={() => open("remove", p.id)}
                      >
                        Remover
                      </button>
                    )}
                  </div>
                ))}
                {!!pending.length && (
                  <div className="eyebrow mt-6">Convites pendentes</div>
                )}
                {pending.map((r) => (
                  <div key={r.user_id} className="entry flex">
                    <Identity p={r.person} me={me} />
                    <button onClick={() => change(g, r.user_id, "cancel")}>
                      Cancelar
                    </button>
                  </div>
                ))}
                <button className="primary full" onClick={() => open("invite")}>
                  Convidar pessoas
                </button>
              </>
            )}
            {modal === "remove" && admin && person && (
              <>
                <p>
                  Remover @{person.username} de {g.name}? A pessoa mantém o
                  progresso e as amizades. Para voltar, precisará de outro
                  convite.
                </p>
                <div className="flex between">
                  <button onClick={() => open("manage")}>Cancelar</button>
                  <button
                    className="danger"
                    onClick={() => change(g, person.id, "remove")}
                  >
                    Remover do grupo
                  </button>
                </div>
              </>
            )}
            {modal === "leave" && g && !admin && (
              <>
                <p>
                  Para voltar a {g.name}, você precisará de um novo convite.
                </p>
                <div className="flex between">
                  <button onClick={() => open(null)}>Cancelar</button>
                  <button
                    className="danger"
                    onClick={() => change(g, me, "leave")}
                  >
                    Sair do grupo
                  </button>
                </div>
              </>
            )}
            {modal === "detail" && person && visits[target] && (
              <>
                <Identity p={person} me={me} owner={g.owner_id} />
                <div className="summary">
                  <div className="between flex">
                    <b>
                      {openVisits(net, visits[target]).size} de{" "}
                      {net.stations.length} estações
                    </b>
                    <strong className="ratio">
                      {pct(
                        openVisits(net, visits[target]).size,
                        net.stations.length,
                      )}
                      %
                    </strong>
                  </div>
                </div>
                {net.lines.map((l) => {
                  const n = progress(net.links, visits[target], l.id),
                    t = net.links.filter((x) => x.line_id === l.id).length;
                  return (
                    <div className="line" key={l.id}>
                      <div className="between flex">
                        <b>
                          {l.id} – {l.name}
                        </b>
                        <span>
                          {n}/{t} · {pct(n, t)}%
                        </span>
                      </div>
                      <div className="track">
                        <i
                          style={{
                            width: (n * 100) / t + "%",
                            background: l.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </fieldset>
        </dialog>
      )}
    </div>
  );
}
