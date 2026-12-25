import { useEffect, useState } from "react";
import {
  ShieldCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
} from "lucide-react";
import { Avatar } from "./avatar";
import { db, pct, type Person } from "./data";

type Entry = Pick<
  Person,
  "username" | "display_name" | "avatar_animal" | "avatar_bg" | "avatar_fur"
> & { visits: number; created_at: string };
type Report = {
  users: number;
  week: number;
  month: number;
  stations: number;
  visits: number;
  ratings: number;
  groups: number;
  matches: number;
  rows: Entry[];
};
const date = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
});
const format = new Intl.NumberFormat("pt-BR");

export function AdminPanel() {
  const [allowed, allow] = useState(false),
    [opened, toggle] = useState(false);
  const [q, search] = useState(""),
    [order, sort] = useState("newest"),
    [page, go] = useState(1),
    [revision, refresh] = useState(0);
  const [report, set] = useState<Report | null>(null),
    [error, fail] = useState(false);
  useEffect(() => {
    let live = true;
    const check = async () => {
      const {
        data: { session },
      } = await db.auth.getSession();
      if (!live) return;
      if (!session) {
        allow(false);
        toggle(false);
        set(null);
        return;
      }
      const { data, error } = await db.rpc("read_admin_panel", {
        term: opened ? q.trim().replace(/^@/, "") : "",
        ordering: order,
        page_no: opened ? page : 0,
      });
      if (!live) return;
      if (error) {
        set(null);
        fail(true);
        return;
      }
      if (!data) {
        allow(false);
        toggle(false);
        set(null);
        return;
      }
      allow(true);
      if (opened) set(data as Report);
    };
    set(null);
    fail(false);
    const t = setTimeout(check, opened && q ? 250 : 0);
    const revoke = () => {
      if (live) {
        set(null);
        toggle(false);
        allow(false);
        refresh((v) => v + 1);
      }
    };
    const {
      data: { subscription },
    } = db.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") revoke();
    });
    const visibility = () => {
      if (document.visibilityState === "visible") refresh((v) => v + 1);
    };
    document.addEventListener("visibilitychange", visibility);
    window.addEventListener("online", visibility);
    return () => {
      live = false;
      clearTimeout(t);
      subscription.unsubscribe();
      document.removeEventListener("visibilitychange", visibility);
      window.removeEventListener("online", visibility);
    };
  }, [q, opened, order, page, revision]);
  if (!allowed) return null;
  const pages = Math.max(1, Math.ceil((report?.matches || 0) / 20));
  return (
    <section className="panel admin-box">
      <button
        className="admin-toggle"
        aria-expanded={opened}
        onClick={() => {
          toggle(!opened);
          set(null);
          search("");
          go(1);
        }}
      >
        <ShieldCheck size={21} />
        Administração<small>Somente consulta</small>
        <ChevronDown size={18} />
      </button>
      {opened && (
        <div className="admin-body">
          <div className="flex items-center justify-between">
            <h2>Visão geral</h2>
            <button
              onClick={() => refresh((v) => v + 1)}
              className="link flex items-center"
            >
              <RefreshCw size={15} />
              Atualizar
            </button>
          </div>
          <dl>
            {(
              [
                ["Contas", report?.users],
                ["Novas em 7 dias", report?.week],
                ["Novas em 30 dias", report?.month],
                ["Visitas", report?.visits],
                ["Avaliações", report?.ratings],
                ["Grupos", report?.groups],
              ] as const
            ).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value == null ? "—" : format.format(value)}</dd>
              </div>
            ))}
          </dl>
          <h2>
            Usuários
            {report && (
              <small>
                {format.format(report.matches)}{" "}
                {report.matches === 1 ? "resultado" : "resultados"}
              </small>
            )}
          </h2>
          <div className="admin-tools">
            <label className="search">
              <Search size={17} />
              <input
                type="search"
                maxLength={64}
                aria-label="Buscar contas"
                placeholder="Nome ou @usuário"
                value={q}
                onChange={(e) => {
                  search(e.target.value);
                  go(1);
                }}
              />
            </label>
            <select
              aria-label="Ordenar contas"
              value={order}
              onChange={(e) => {
                sort(e.target.value);
                go(1);
              }}
            >
              <option value="newest">Mais recentes</option>
              <option value="oldest">Mais antigos</option>
              <option value="username">Usuário (A–Z)</option>
              <option value="visits">Maior progresso</option>
            </select>
          </div>
          {error ? (
            <p role="alert">
              Não foi possível carregar a lista. Tente atualizar.
            </p>
          ) : !report ? (
            <p role="status">Carregando…</p>
          ) : (
            <>
              {report.rows.length === 0 ? (
                <p>Nenhuma conta encontrada.</p>
              ) : (
                <ul>
                  {report.rows.map((u) => (
                    <li key={u.username}>
                      <a href={"#perfil/" + u.username}>
                        <Avatar p={u} size={40} />
                        <div>
                          <b>{u.display_name}</b>
                          <small>@{u.username}</small>
                        </div>
                        <div className="admin-progress">
                          <b>{pct(u.visits, report.stations)}%</b>
                          <small>
                            {u.visits} de {report.stations} estações
                          </small>
                        </div>
                        <small className="admin-date">
                          Cadastro{" "}
                          <time dateTime={u.created_at}>
                            {date.format(new Date(u.created_at))}
                          </time>
                        </small>
                        <ChevronRight size={17} />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {(pages > 1 || page > 1) && (
                <div className="flex items-center justify-between mt-4">
                  <button
                    className="link flex items-center"
                    disabled={page === 1}
                    onClick={() => go(page - 1)}
                  >
                    <ChevronLeft size={16} />
                    Anterior
                  </button>
                  <small>
                    {page} / {pages}
                  </small>
                  <button
                    className="link flex items-center"
                    disabled={page >= pages}
                    onClick={() => go(page + 1)}
                  >
                    Próxima
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
