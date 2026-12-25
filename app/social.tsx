import { Avatar, AvatarEditor } from "./avatar";
import { AdminPanel } from "./admin-panel";
import {
  Password,
  RecoveryInput,
  RequestLink,
  AccountSettings,
  account,
} from "./account";
import { useState, useEffect } from "react";

import {
  Share2,
  Check,
  Star,
  UserPlus,
  UserMinus,
  Map as MapIcon,
  ArrowUpRight,
} from "lucide-react";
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
  openVisits,
  catalog,
  lineName,
} from "./data";

export function Terms() {
  return (
    <details className="terms">
      <summary>Termos de uso e privacidade</summary>
      <p>
        O Trilho SP é um projeto independente para registrar viagens. Os
        trajetos são ilustrativos e algumas posições são estimadas. Consulte as
        operadoras para planejar sua viagem.
      </p>
      <p>
        Registre suas próprias visitas. Publique avaliações respeitosas, sem
        assédio, spam ou dados pessoais de terceiros. Você pode editar sua nota
        e seu comentário ao reabrir uma estação ou linha.
      </p>
      <p>
        Nome, usuário, avatar, favoritas, visitas, avaliações, comentários e
        selos são públicos. Os pedidos de amizade ficam visíveis apenas para as
        pessoas envolvidas. Participantes veem os integrantes de seus grupos.
        Convites são visíveis para quem administra o grupo e para a pessoa
        convidada. Guardamos os dados da conta e os registros de atividade para
        manter seu progresso. O e-mail opcional é privado e usado apenas para
        confirmar o endereço e recuperar o acesso. O Resend entrega os links.
        Você pode remover o endereço ou excluir a conta em Editar perfil. Ao
        excluir a conta, seus registros e amizades são apagados. A sessão e o
        tema ficam salvos neste navegador.
      </p>
      <p>
        O mapa carrega imagens do OpenStreetMap da região em exibição. A função
        “Minha localização” usa a permissão do aparelho para centralizar o mapa.
        O Trilho SP não grava a localização no perfil.
      </p>
    </details>
  );
}

export function Login({ close }: { close: () => void }) {
  const [forgot, recover] = useState(false),
    [sent, confirm] = useState(""),
    [signup, set] = useState(false),
    [msg, say] = useState(""),
    [busy, wait] = useState(false);
  if (forgot) return <RequestLink back={() => recover(false)} />;
  if (sent)
    return (
      <div>
        <h1>Conta criada</h1>
        <p role="status">{sent}</p>
        <button className="primary" onClick={close}>
          Continuar
        </button>
      </div>
    );
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        wait(true);
        say("");
        const f = new FormData(e.currentTarget),
          username = String(f.get("username")).toLowerCase().trim(),
          password = String(f.get("password"));
        try {
          if (signup) {
            if (new TextEncoder().encode(password).length > 72) {
              say("Use uma senha de até 72 bytes.");
              return;
            }
            const res = await fetch("/api/cadastro", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                username,
                password,
                display_name: String(f.get("display") || ""),
              }),
            });
            if (!res.ok) {
              say("Cadastro indisponível ou usuário já cadastrado.");
              return;
            }
          }
          const { error } = await db.auth.signInWithPassword({
            email: username + "@internal.invalid",
            password,
          });
          if (error) say("Não foi possível entrar. Confira usuário e senha.");
          else if (signup && f.get("email")) {
            try {
              await account("enviar", {
                email: String(f.get("email")),
                password,
              });
              confirm("Confirme o e-mail pelo link enviado em até 30 minutos.");
            } catch (err) {
              confirm(
                (err as Error).message +
                  " Você pode tentar novamente em Editar perfil.",
              );
            }
          } else close();
        } catch {
          say("Confira sua conexão.");
        } finally {
          wait(false);
        }
      }}
    >
      <img width="44" alt="" src="/mark.svg" />
      <h1>{signup ? "Criar conta" : "Entrar no Trilho"}</h1>
      <label>
        Usuário
        <input
          autoComplete="username"
          required
          name="username"
          pattern="[A-Za-z0-9_]{3,24}"
          title="3 a 24 letras sem acento, números ou _"
          placeholder="seu_usuario"
        />
      </label>
      {signup && (
        <label>
          Nome de exibição
          <input
            name="display"
            maxLength={48}
            placeholder="Como quer aparecer?"
          />
        </label>
      )}
      {signup && <RecoveryInput />}
      <Password key={String(signup)} fresh={signup} />
      {!signup && (
        <button
          type="button"
          className="link"
          onClick={() => {
            say("");
            recover(true);
          }}
        >
          Esqueci minha senha
        </button>
      )}
      {signup && (
        <p>
          Seu perfil, visitas e avaliações são públicos. Para recuperar a conta,
          adicione e confirme um e-mail privado agora ou no perfil.
        </p>
      )}
      {signup && <Terms />}
      <p role="alert">{msg}</p>
      <button className="primary w-full" disabled={busy}>
        {busy ? "Aguarde…" : signup ? "Criar conta" : "Entrar"}
      </button>
      <button
        type="button"
        className="link w-full mt-4"
        onClick={() => {
          set(!signup);
          say("");
        }}
      >
        {signup ? "Já tenho conta" : "Criar uma conta"}
      </button>
    </form>
  );
}

type Common = {
  net: Network;
  tick: number;
  refresh: () => void;
  login: () => void;
};
type Wall = Review & { profiles: Person; updated_at: string };
export function Editor({
  item,
  net,
  who,
  own,
  login,
  refresh,
  tick,
  suspended,
  onDetails,
}: Common & {
  item: Line | Station;
  who: string;
  own?: Review;
  suspended: boolean;
  onDetails: () => void;
}) {
  const s = "lat" in item ? item : null;
  const table = s ? "user_station_status" : "user_line_review",
    field = s ? "station_id" : "line_id";
  const [rating, rate] = useState<number | null>(null),
    [comment, write] = useState(""),
    [visited, visit] = useState(false),
    [msg, say] = useState(""),
    [busy, wait] = useState(false);
  const [stat, set] = useState<Stat>(),
    [wall, show] = useState<Wall[]>([]),
    [limit, more] = useState(10);
  useEffect(() => {
    rate(own?.rating ?? null);
    write(own?.comment || "");
    visit(!!own?.visited);
  }, [own]);
  useEffect(() => {
    let live = true;
    db.from(s ? "station_stats" : "line_stats")
      .select("*")
      .eq(field, item.id)
      .maybeSingle()
      .then(({ data }) => {
        if (live) set(data as Stat);
      });
    db.from(table)
      .select("*,profiles(*)")
      .eq(field, item.id)
      .or("rating.not.is.null,comment.not.is.null")
      .order("updated_at", { ascending: false })
      .limit(limit)
      .then(({ data, error }) => {
        if (live) {
          show((data || []) as unknown as Wall[]);
          if (error) say("Falha ao carregar o mural.");
        }
      });
    return () => {
      live = false;
    };
  }, [field, item.id, limit, s, table, tick]);
  if (suspended) return null;
  async function save() {
    if (!who) return login();
    if (!s && rating === null) return say("Escolha uma nota de 0 a 5.");
    wait(true);
    const { error } = await db.from(table).upsert(
      {
        user_id: who,
        [field]: item.id,
        rating,
        comment: comment.trim() || null,
        ...(s ? { visited } : {}),
      },
      { onConflict: "user_id," + field },
    );
    wait(false);
    say(error ? "Não foi possível salvar. Tente de novo." : "Salvo!");
    if (!error) refresh();
  }
  return (
    <>
      <div className="eyebrow">{s ? "Estação" : "Linha " + item.id}</div>
      <h1>{item.name}</h1>
      <p>
        {s
          ? s.neighborhood + (s.opened_year ? " · " + s.opened_year : "")
          : "operator" in item && item.operator}
      </p>
      {s && (
        <div className="flex flex-wrap gap-2 my-3">
          {net.links
            .filter((x) => x.station_id === s.id)
            .map((x) => (
              <span className="chip" key={x.line_id}>
                {lineName(net.lines.find((l) => l.id === x.line_id)!)}
                {x.planned ? " • prevista" : ""}
              </span>
            ))}
        </div>
      )}
      {s?.estimated && <small>Localização estimada • em revisão</small>}
      <div className="flex gap-2 items-center my-4">
        <Star className="accent" size={18} />
        <b>{average(stat)}</b> · {stat?.votes || 0}{" "}
        {stat?.votes === 1 ? "avaliação" : "avaliações"}
        {s && (
          <button className="link ml-auto" onClick={onDetails}>
            Detalhes <ArrowUpRight size={16} />
          </button>
        )}
      </div>
      <div className="editor">
        {s && (
          <label className="flex gap-3 items-center font-bold">
            <input
              type="checkbox"
              checked={visited}
              onChange={(e) => {
                visit(e.target.checked);
                say("");
              }}
            />
            Estação visitada
          </label>
        )}
        <div className="rating-head">
          Sua nota
          <output aria-live="polite">
            {rating === null
              ? "Sem nota"
              : rating.toLocaleString("pt-BR") + " / 5"}
          </output>
          {s && rating !== null && (
            <button
              className="link"
              onClick={() => {
                rate(null);
                say("");
              }}
            >
              Limpar
            </button>
          )}
        </div>
        <div className="stars" role="group" aria-label="Sua nota">
          <button
            aria-label="0 estrelas"
            aria-pressed={rating === 0}
            onClick={() => {
              rate(0);
              say("");
            }}
          >
            0
          </button>
          {[1, 2, 3, 4, 5].map((i) => (
            <span className="star-pair" key={i}>
              <Star size={32} />
              <Star
                size={32}
                fill="currentColor"
                className="accent fill-star"
                style={{
                  clipPath:
                    "inset(0 " +
                    (rating === null || rating < i - 0.5
                      ? 100
                      : rating === i - 0.5
                        ? 50
                        : 0) +
                    "% 0 0)",
                }}
              />
              {[i - 0.5, i].map((value) => (
                <button
                  key={value}
                  aria-label={
                    value.toLocaleString("pt-BR") +
                    (value === 1 ? " estrela" : " estrelas")
                  }
                  aria-pressed={rating === value}
                  onClick={() => {
                    rate(value);
                    say("");
                  }}
                />
              ))}
            </span>
          ))}
        </div>
        <small>Toque na metade esquerda para dar meia estrela.</small>
        <textarea
          aria-label="Comentário público"
          maxLength={320}
          placeholder="Comentário público (opcional)"
          value={comment}
          onChange={(e) => {
            write(e.target.value);
            say("");
          }}
        />
        <button className="primary w-full" disabled={busy} onClick={save}>
          {who ? (busy ? "Salvando…" : "Salvar") : "Entrar para salvar"}
        </button>
        <small role="status">{msg}</small>
      </div>
      <h2>Mural</h2>
      {!wall.length && <p>Ainda não há avaliações.</p>}
      {wall.map((r) => (
        <article key={r.profiles.id}>
          <a
            className="inline-flex gap-2 items-center"
            href={"#perfil/" + r.profiles.username}
          >
            <Avatar p={r.profiles} size={26} />@{r.profiles.username}
          </a>
          {r.rating !== null && <b> ★ {r.rating.toLocaleString("pt-BR")}</b>}
          <p>{r.comment}</p>
        </article>
      ))}
      {wall.length === limit && (
        <button className="link" onClick={() => more(limit + 10)}>
          Ver mais
        </button>
      )}
    </>
  );
}

function Favorites({
  p,
  net,
  own,
  refresh,
}: {
  p: Person;
  net: Network;
  own: boolean;
  refresh: () => void;
}) {
  const [editing, edit] = useState(false),
    [busy, wait] = useState(false),
    [message, say] = useState("");
  const line = net.lines.find((l) => l.id === p.favorite_line_id);
  const station = net.stations.find((s) => s.id === p.favorite_station_id);
  if (!own && !line && !station) return null;
  return (
    <section className="favorites">
      <div className="flex items-center justify-between gap-2">
        <h3>Favoritas</h3>
        {own && (
          <button
            disabled={busy}
            className="link"
            aria-expanded={editing}
            onClick={() => {
              edit(!editing);
              say("");
            }}
          >
            {editing
              ? "Cancelar"
              : line || station
                ? "Editar favoritas"
                : "Escolher favoritas"}
          </button>
        )}
      </div>
      {editing && own ? (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            wait(true);
            say("");
            try {
              const { data, error } = await db
                .from("profiles")
                .update({
                  favorite_line_id: Number(f.get("line")) || null,
                  favorite_station_id: f.get("station") || null,
                })
                .eq("id", p.id)
                .select("id")
                .single();
              if (error || !data) throw Error();
              refresh();
              edit(false);
              say("Favoritas salvas.");
            } catch {
              say(
                "Não foi possível salvar. Confira sua conexão e tente novamente.",
              );
            } finally {
              wait(false);
            }
          }}
        >
          <div className="favorite-grid">
            <label>
              Linha favorita
              <select name="line" defaultValue={line?.id ?? ""}>
                <option value="">Sem favorita</option>
                {net.lines.map((l) => (
                  <option key={l.id} value={l.id}>
                    {lineName(l)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Estação favorita
              <select name="station" defaultValue={station?.id ?? ""}>
                <option value="">Sem favorita</option>
                {[...net.stations]
                  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
              </select>
            </label>
          </div>
          <p>Suas escolhas aparecem no perfil público e no card.</p>
          <button className="primary" disabled={busy}>
            {busy ? "Salvando…" : "Salvar favoritas"}
          </button>
        </form>
      ) : (
        <dl className="favorite-grid">
          <div>
            <dt>Linha favorita</dt>
            <dd>
              {line ? (
                <>
                  <i className="tag" style={{ background: line.color }}>
                    {line.id}
                  </i>{" "}
                  {line.name}
                </>
              ) : (
                "—"
              )}
            </dd>
          </div>
          <div>
            <dt>Estação favorita</dt>
            <dd>
              {station ? (
                <a href={"#estacao/" + station.id}>{station.name}</a>
              ) : (
                "—"
              )}
            </dd>
          </div>
        </dl>
      )}
      <div role="status">{message}</div>
    </section>
  );
}
export function Profile({
  person,
  username,
  net,
  visited,
  tick,
  refresh,
  login,
}: Common & {
  person: Person | null;
  username?: string;
  visited: Set<string>;
}) {
  const [other, set] = useState<Person | null>(null),
    [seen, mark] = useState(new Set<string>()),
    [earned, award] = useState<string[]>([]),
    [msg, say] = useState("");
  const own = !username || username === person?.username,
    p = own ? person : other,
    v = own ? visited : openVisits(net, seen);
  useEffect(() => {
    let live = true;
    if (!own) {
      set(null);
      db.from("profiles")
        .select("*")
        .eq("username", username)
        .maybeSingle()
        .then(({ data }) => {
          if (live) set(data as Person);
        });
    }
    return () => {
      live = false;
    };
  }, [username, own]);
  useEffect(() => {
    if (!p) return;
    let live = true;
    db.from("user_achievements")
      .select("achievement_code")
      .eq("user_id", p.id)
      .then(({ data }) => {
        if (live) award((data || []).map((x) => x.achievement_code));
      });
    if (!own)
      db.from("user_station_status")
        .select("station_id")
        .eq("user_id", p.id)
        .eq("visited", true)
        .then(({ data }) => {
          if (live) mark(new Set(data?.map((x) => x.station_id)));
        });
    return () => {
      live = false;
    };
  }, [p, own, tick]);
  async function share() {
    say("Gerando…");
    try {
      const token = (await db.auth.getSession()).data.session?.access_token;
      const r = await fetch("/api/card", {
        headers: { Authorization: "Bearer " + token },
      });
      if (!r.ok) throw Error();
      const file = new File([await r.blob()], "trilho-sp.png", {
        type: "image/png",
      });
      if (
        matchMedia("(pointer: coarse)").matches &&
        navigator.canShare?.({ files: [file] })
      )
        await navigator.share({ files: [file] });
      else {
        const a = document.createElement("a");
        a.download = file.name;
        a.href = URL.createObjectURL(file);
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }
      say("");
    } catch {
      say("Compartilhamento cancelado ou indisponível.");
    }
  }
  if (!p)
    return own ? (
      <section className="panel block">
        <h1>Seu perfil</h1>
        <p>
          Entre para registrar visitas, colecionar selos e comparar seu
          progresso com amigos.
        </p>
        <button className="primary" onClick={login}>
          Entrar ou criar conta
        </button>
      </section>
    ) : (
      <p>Perfil indisponível.</p>
    );
  return (
    <>
      <div className="profile-id">
        {own ? (
          <AvatarEditor person={p} refresh={refresh} key={p.id} />
        ) : (
          <Avatar p={p} size={78} />
        )}
        <div>
          <div className="eyebrow">@{p.username}</div>
          <h1>{p.display_name}</h1>
        </div>
      </div>
      {own && <AccountSettings key={p.id} person={p} refresh={refresh} />}
      {own && person && <AdminPanel key={person.id} />}
      <section className="panel block">
        <h2>
          {pct(v.size, net.stations.length)}% da rede{" "}
          <small>
            {v.size} de {net.stations.length}
          </small>
        </h2>
        <progress value={v.size} max={net.stations.length} />
        <p>Só estações abertas. Conexões contam uma vez no total.</p>
        <Favorites key={p.id} {...{ p, net, own, refresh }} />
        {own && (
          <button className="primary" onClick={share}>
            <Share2 size={17} />
            Compartilhar card
          </button>
        )}
        {msg}
      </section>
      {own && (
        <Friends
          id={p.id}
          total={net.stations.length}
          tick={tick}
          refresh={refresh}
        />
      )}
      <section className="panel block">
        <h2>
          Selos{" "}
          <small>
            {earned.length}{" "}
            {earned.length === 1 ? "desbloqueado" : "desbloqueados"}
          </small>
        </h2>
        <div className="badges">
          {catalog(net.lines).map(([code, title, desc, icon, color], i) => (
            <div key={code} className={earned.includes(code) ? "" : "locked"}>
              <svg
                viewBox="0 0 72 76"
                width="66"
                style={{
                  color:
                    color ||
                    ["#bafa56", "#69d3ff", "#ffac69", "#fe8294"][i % 4],
                }}
              >
                <path
                  d="M19 47L11 74L31 67L36 54L41 67L61 74L53 47"
                  fill="currentColor"
                  opacity=".6"
                />
                <path
                  d="M36 2L62 16V45L36 60L10 45V16Z"
                  stroke="currentColor"
                  strokeWidth="3"
                  fill="#11161c"
                />
                <circle
                  cx="36"
                  cy="31"
                  r="21"
                  stroke="currentColor"
                  strokeDasharray="3 3"
                  fill="none"
                />
                <text
                  x="36"
                  y="37"
                  textAnchor="middle"
                  fill="currentColor"
                  fontSize="17"
                >
                  {icon}
                </text>
              </svg>
              <b>{title}</b>
              <small>{desc}</small>
            </div>
          ))}
        </div>
      </section>
      <section className="panel block">
        <h2>Por linha</h2>
        {net.lines.map((l) => {
          const n = progress(net.links, v, l.id),
            total = net.links.filter((x) => x.line_id === l.id).length;
          return (
            <article key={l.id}>
              {lineName(l)}
              <b className="float-right">
                {n}/{total} · {pct(n, total)}%
              </b>
              <progress value={n} max={total} style={{ color: l.color }} />
            </article>
          );
        })}
      </section>
    </>
  );
}

type Relation = {
  created_at: string;
  user_id: string;
  friend_id: string;
  status: string;
};
function Friends({
  id,
  total,
  tick,
  refresh,
}: {
  id: string;
  total: number;
  tick: number;
  refresh: () => void;
}) {
  const [q, search] = useState(""),
    [users, list] = useState<Person[]>([]),
    [rows, update] = useState<Relation[]>([]),
    [removing, setRemoving] = useState(""),
    [counts, set] = useState<Record<string, number>>({}),
    [error, say] = useState("");
  useEffect(() => {
    let live = true;
    const handle = setTimeout(async () => {
      const { data } = await db
        .from("friendships")
        .select("*")
        .or("user_id.eq." + id + ",friend_id.eq." + id);
      const rel = (data || []) as Relation[];
      const ids = rel.map((r) => (r.user_id === id ? r.friend_id : r.user_id));
      const base = db.from("profiles").select("*").neq("id", id);
      const { data: people } = q
        ? await base
            .ilike("username", "%" + q.replaceAll("_", "\\_") + "%")
            .limit(15)
        : ids.length
          ? await base.in("id", ids)
          : { data: [] };
      const { data: visits } = ids.length
        ? await db.from("progress").select("*").in("user_id", ids)
        : { data: [] };
      if (live) {
        update(rel);
        list((people || []) as Person[]);
        set(
          Object.fromEntries(visits?.map((x) => [x.user_id, x.visits]) || []),
        );
      }
    }, 200);
    return () => {
      live = false;
      clearTimeout(handle);
    };
  }, [q, id, tick]);
  async function removeFriend(friend: Person, relation: Relation) {
    if (
      removing ||
      !window.confirm(
        "Desfazer a amizade com @" +
          friend.username +
          "? Vocês sairão da lista de amigos um do outro.",
      )
    )
      return;
    setRemoving(friend.id);
    say("");
    try {
      const { data, error } = await db
        .from("friendships")
        .delete()
        .eq("user_id", relation.user_id)
        .eq("friend_id", relation.friend_id)
        .eq("status", "accepted")
        .eq("created_at", relation.created_at)
        .select("friend_id")
        .maybeSingle();
      if (error) throw error;
      if (data) {
        update((old) =>
          old.filter(
            (r) =>
              r.user_id !== relation.user_id ||
              r.friend_id !== relation.friend_id,
          ),
        );
        if (!q) list((old) => old.filter((u) => u.id !== friend.id));
        say("Amizade com @" + friend.username + " desfeita.");
      } else say("Esta amizade já mudou. Atualizando a lista.");
      refresh();
    } catch {
      say("Não foi possível desfazer a amizade. Tente novamente.");
    } finally {
      setRemoving("");
    }
  }
  async function act(friend: string, accept: boolean) {
    const table = db.from("friendships");
    const { error } = accept
      ? await table
          .update({ status: "accepted" })
          .eq("user_id", friend)
          .eq("friend_id", id)
      : await table.insert({ user_id: id, friend_id: friend });
    say(error ? "Não foi possível atualizar o convite." : "");
    refresh();
  }
  return (
    <section className="panel block">
      <h2>Amigos</h2>
      <input
        placeholder="Buscar por usuário"
        aria-label="Buscar amigo"
        value={q}
        onChange={(e) =>
          search(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))
        }
      />
      <div role="status">{error}</div>
      {users.map((u) => {
        const r = rows.find((r) => r.user_id === u.id || r.friend_id === u.id);
        return (
          <article
            key={u.id}
            className="flex flex-wrap justify-between gap-2 items-center"
          >
            <a
              className="min-w-0 flex-1 flex items-center gap-2"
              href={"#perfil/" + u.username}
            >
              <Avatar p={u} size={32} />@{u.username}
            </a>
            {r?.status === "accepted" ? (
              <div className="flex items-center gap-3 friend-actions">
                <span>{pct(counts[u.id] || 0, total)}%</span>
                <a
                  className="link flex items-center"
                  aria-label={"Ver mapa de @" + u.username}
                  href={"#mapa/" + u.username}
                >
                  <MapIcon size={16} />
                  Ver mapa
                </a>
                <button
                  className="flex items-center gap-1 text-sm min-h-10"
                  aria-label={"Desfazer amizade com @" + u.username}
                  disabled={!!removing}
                  onClick={() => removeFriend(u, r)}
                >
                  <UserMinus size={17} />
                  {removing === u.id ? "Removendo…" : "Remover"}
                </button>
              </div>
            ) : r?.user_id === id ? (
              "Enviado"
            ) : (
              <button className="link" onClick={() => act(u.id, !!r)}>
                {r ? (
                  <>
                    <Check />
                    Aceitar
                  </>
                ) : (
                  <>
                    <UserPlus />
                    Adicionar
                  </>
                )}
              </button>
            )}
          </article>
        );
      })}
      {!users.length && (
        <p>
          {q
            ? "Nenhum usuário encontrado."
            : "Busque alguém para enviar um convite."}
        </p>
      )}
    </section>
  );
}
