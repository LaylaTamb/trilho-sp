"use client";
import { useEffect, useState } from "react";
import { Eye, EyeOff, Pencil } from "lucide-react";
import { db, type Person } from "./data";

export async function account(
  action: string,
  fields: Record<string, string> = {},
  authenticated = true,
) {
  const token = authenticated
    ? (await db.auth.getSession()).data.session?.access_token
    : null;
  const res = await fetch("/api/conta", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
    body: JSON.stringify({ action, ...fields }),
  });
  const data = await res.json();
  if (!res.ok || !data.ok) throw Error(data.message || "Serviço indisponível.");
  return data;
}
export function Password({
  label = "Senha",
  fresh = false,
}: {
  label?: string;
  fresh?: boolean;
}) {
  const [show, set] = useState(false);
  return (
    <div className="password-field">
      <label>
        {label}
        <input
          name="password"
          type={show ? "text" : "password"}
          required
          minLength={8}
          autoComplete={fresh ? "new-password" : "current-password"}
          placeholder={fresh ? "Mínimo de 8 caracteres" : "Sua senha"}
        />
      </label>
      <button
        type="button"
        aria-label={show ? "Ocultar senha" : "Mostrar senha"}
        onClick={() => set(!show)}
      >
        {show ? <EyeOff size={19} /> : <Eye size={19} />}
      </button>
    </div>
  );
}
export function RecoveryInput({ required = false }: { required?: boolean }) {
  return (
    <label>
      E-mail de recuperação{!required ? " (opcional)" : ""}
      <input
        type="email"
        name="email"
        autoComplete="email"
        maxLength={254}
        required={required}
        placeholder="voce@exemplo.com"
      />
    </label>
  );
}
export function RequestLink({ back }: { back: () => void }) {
  const [msg, say] = useState(""),
    [busy, wait] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        wait(true);
        try {
          await account(
            "recuperar",
            { email: String(new FormData(e.currentTarget).get("email")) },
            false,
          );
          say(
            "Se este e-mail estiver confirmado, você receberá um link válido por 30 minutos. Confira também o spam.",
          );
        } catch (err) {
          say((err as Error).message);
        } finally {
          wait(false);
        }
      }}
    >
      <h1>Recuperar conta</h1>
      <p>Use o endereço que você confirmou no cadastro ou no perfil.</p>
      <RecoveryInput required />
      <p role="status">{msg}</p>
      <button className="primary w-full" disabled={busy}>
        Enviar link
      </button>
      <button type="button" className="link w-full mt-4" onClick={back}>
        Voltar para entrar
      </button>
    </form>
  );
}
export function AccountSettings({
  person,
  refresh,
}: {
  person: Person;
  refresh: () => void;
}) {
  const [open, toggle] = useState(false),
    [busy, wait] = useState(false),
    [msg, say] = useState(""),
    [notice, notify] = useState("");
  const [status, setStatus] = useState<{ email?: string; pending?: string }>();
  useEffect(() => {
    if (!open) return;
    let live = true;
    account("status")
      .then((data) => {
        if (live) setStatus(data);
      })
      .catch(() => {
        if (live) notify("Não foi possível consultar o e-mail.");
      });
    return () => {
      live = false;
    };
  }, [open]);
  return (
    <div className="settings">
      <button
        className="link inline-flex items-center gap-2"
        aria-expanded={open}
        onClick={() => {
          toggle(!open);
          say("");
          notify("");
          setStatus(undefined);
        }}
      >
        <Pencil size={15} />
        {open ? "Fechar edição" : "Editar perfil"}
      </button>
      {open && (
        <div className="panel block">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              wait(true);
              say("");
              try {
                const username = String(f.get("username")).trim().toLowerCase();
                await account("perfil", {
                  username,
                  display_name: String(f.get("display")).trim(),
                });
                if (username !== person.username) {
                  location.hash = "perfil";
                  await db.auth.refreshSession();
                }
                refresh();
                say("Perfil salvo. Use @" + username + " para entrar.");
              } catch (error) {
                say((error as Error).message);
              } finally {
                wait(false);
              }
            }}
          >
            <h2>Perfil público</h2>
            <label>
              Nome de exibição
              <input
                required
                maxLength={48}
                name="display"
                defaultValue={person.display_name}
              />
            </label>
            <label>
              Usuário
              <input
                required
                name="username"
                pattern="[A-Za-z0-9_]{3,24}"
                title="3 a 24 letras sem acento, números ou _"
                defaultValue={person.username}
              />
            </label>
            <p>
              Alterar o usuário muda seu login e o link do perfil. Suas visitas,
              avaliações e amizades continuam na conta.
            </p>
            <button className="primary" disabled={busy}>
              Salvar perfil
            </button>
            <p role="status">{msg}</p>
          </form>
          <h2>Recuperação da conta</h2>
          {status && (
            <>
              <p>
                {status.email
                  ? "E-mail confirmado • " + status.email
                  : "Nenhum e-mail confirmado."}
              </p>
              {status.pending && <p>Confirmação pendente • {status.pending}</p>}
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget,
                    f = new FormData(form);
                  const remove =
                    (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                      "name",
                    ) === "remove";
                  if (
                    remove &&
                    !window.confirm(
                      "Remover o e-mail e invalidar os links de recuperação?",
                    )
                  )
                    return;
                  wait(true);
                  notify("");
                  try {
                    await account(remove ? "remover" : "enviar", {
                      email: String(f.get("email")),
                      password: String(f.get("password")),
                    });
                    form.reset();
                    setStatus(await account("status"));
                    notify(
                      remove
                        ? "Endereço removido."
                        : "Confira sua caixa de entrada e confirme o endereço em até 30 minutos.",
                    );
                  } catch (err) {
                    notify((err as Error).message);
                  } finally {
                    wait(false);
                  }
                }}
              >
                <RecoveryInput required />
                <Password label="Senha atual" />
                <button disabled={busy} className="primary">
                  Enviar confirmação
                </button>
                {(status.email || status.pending) && (
                  <button
                    disabled={busy}
                    name="remove"
                    formNoValidate
                    className="link ml-3"
                  >
                    Remover e-mail
                  </button>
                )}
              </form>
            </>
          )}
          <p role="status">{notice}</p>
          <DeleteAccount person={person} />
        </div>
      )}
    </div>
  );
}

function DeleteAccount({ person }: { person: Person }) {
  const [expanded, toggle] = useState(false),
    [busy, wait] = useState(false),
    [error, say] = useState("");
  return (
    <section className="delete-account">
      {!expanded ? (
        <button className="danger" onClick={() => toggle(true)}>
          Excluir conta
        </button>
      ) : (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy) return;
            const password = String(
              new FormData(e.currentTarget).get("password"),
            );
            if (
              !window.confirm(
                "Excluir definitivamente a conta @" +
                  person.username +
                  " e todos os seus dados? Esta ação não pode ser desfeita.",
              )
            )
              return;
            wait(true);
            say("");
            try {
              await account("excluir", { password, username: person.username });
            } catch (err) {
              say((err as Error).message);
              wait(false);
              return;
            }
            try {
              await db.auth.signOut({ scope: "local" });
            } finally {
              location.replace("/#perfil");
              location.reload();
            }
          }}
        >
          <h2>Excluir minha conta</h2>
          <p>
            Você perderá definitivamente seu perfil @{person.username}, visitas,
            avaliações, comentários, favoritas, selos, amizades e e-mail de
            recuperação. Seus grupos passarão à primeira pessoa que aceitou o
            convite e ainda participa. Grupos sem outros participantes serão
            excluídos.
          </p>
          <Password label="Confirme sua senha atual" />
          <p role="alert">{error}</p>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              className="link"
              disabled={busy}
              onClick={() => {
                toggle(false);
                say("");
              }}
            >
              Cancelar
            </button>
            <button type="submit" className="danger" disabled={busy}>
              {busy ? "Excluindo…" : "Excluir definitivamente"}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
