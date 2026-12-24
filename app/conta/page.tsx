"use client";
import { useEffect, useState } from "react";
import { account, Password } from "../account";
export default function Confirm() {
  const [link, set] = useState<{ action: string; token: string }>(),
    [message, say] = useState(""),
    [done, finish] = useState(false),
    [busy, wait] = useState(false);
  useEffect(() => {
    const match = location.hash.match(
      /^#(confirmar|redefinir)=([a-f0-9]{64})$/,
    );
    if (match) {
      set({ action: match[1], token: match[2] });
      history.replaceState(null, "", location.pathname);
    } else say("Abra o link recebido por e-mail.");
  }, []);
  const reset = link?.action === "redefinir";
  return (
    <main className="account-link">
      <section className="panel block">
        <img src="/mark.svg" width="44" alt="Trilho SP" />
        <h1>
          {done
            ? "Tudo certo"
            : reset
              ? "Redefinir senha"
              : link
                ? "Confirmar e-mail"
                : "Sua conta"}
        </h1>
        {link && !done && (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const password = String(
                new FormData(e.currentTarget).get("password") || "",
              );
              wait(true);
              try {
                const data = await account(
                  link.action,
                  { token: link.token, password },
                  false,
                );
                say(
                  reset
                    ? "Senha alterada. Entre com @" +
                        data.username +
                        " e a nova senha."
                    : "E-mail confirmado. Agora você pode usá-lo para recuperar a conta.",
                );
                finish(true);
              } catch (error) {
                say((error as Error).message);
              } finally {
                wait(false);
              }
            }}
          >
            {reset ? (
              <Password fresh label="Nova senha" />
            ) : (
              <p>
                Confirme apenas se você pediu para adicionar este endereço ao
                Trilho SP.
              </p>
            )}
            <button className="primary" disabled={busy}>
              {reset ? "Salvar nova senha" : "Confirmar e-mail"}
            </button>
          </form>
        )}
        <p role="status">{message}</p>
        <a className="link" href="/#perfil">
          Voltar ao Trilho SP
        </a>
      </section>
    </main>
  );
}
