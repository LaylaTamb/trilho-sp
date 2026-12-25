import { createClient } from "npm:@supabase/supabase-js@2.121.0";
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const url = Deno.env.get("SUPABASE_URL")!;
const client = () =>
  createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
const admin = client();
const table = () => admin.from("account_recovery");
const apiKey = Deno.env.get("RESEND_API_KEY");
const from = Deno.env.get("RECOVERY_FROM");
const site = Deno.env.get("APP_URL");
const hex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
async function digest(value: string) {
  return hex(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)),
    ),
  );
}
const ok = (data = {}) => Response.json({ ok: true, ...data });
const fail = (message = "Não foi possível concluir. Tente novamente.") =>
  Response.json({ ok: false, message }, { status: 400 });
const invalid = () =>
  fail("Link inválido, expirado ou já utilizado. Solicite outro.");
const emptyReset = { reset_hash: null, reset_until: null };
const emptyVerify = { pending: null, verify_hash: null, verify_until: null };
async function send(email: string, username: string, id?: string) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const hash = await digest(token);
  const now = Date.now(),
    until = new Date(now + 1800000).toISOString(),
    last = new Date(now - 60000).toISOString(),
    sent = new Date(now).toISOString();
  const query = id
    ? table()
        .update({
          pending: email,
          verify_hash: hash,
          verify_until: until,
          verify_sent: sent,
        })
        .eq("user_id", id)
        .lt("verify_sent", last)
    : table()
        .update({ reset_hash: hash, reset_until: until, reset_sent: sent })
        .eq("email", email)
        .lt("reset_sent", last);
  const { data, error } = await query.select("user_id").maybeSingle();
  if (error) return fail();
  if (!data) return fail("Aguarde um minuto antes de pedir outro link.");
  const subject = id ? "Confirme seu e-mail" : "Redefina sua senha";
  const link = new URL("/conta", site);
  link.hash = (id ? "confirmar" : "redefinir") + "=" + token;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [email],
      subject: "Trilho SP • " + subject,
      text:
        subject +
        (id ? " para a conta @" + username : "") +
        " no Trilho SP. O link vale por 30 minutos e só pode ser usado uma vez.\n\n" +
        link.href +
        "\n\nSe não fez o pedido, ignore esta mensagem.",
    }),
  });
  return response.ok
    ? ok()
    : fail("Não foi possível enviar o e-mail. Tente novamente em um minuto.");
}
Deno.serve(async (req) => {
  if (req.method !== "POST") return fail();
  try {
    const {
      action,
      token,
      password,
      session,
      username,
      display_name,
      email: address,
    } = await req.json();
    const email =
      typeof address === "string" ? address.trim().toLowerCase() : "";
    if (action === "enviar" || action === "recuperar") {
      if (!apiKey || !from || !site || new URL(site).protocol !== "https:")
        return fail("Envio de e-mail ainda não configurado.");
      if (
        email.length > 254 ||
        !/^\S+@[^\s@]+\.[^\s@]+$/.test(email) ||
        /[<>,;\r\n]/.test(email)
      )
        return fail("Confira o e-mail.");
      if (action === "recuperar") {
        EdgeRuntime.waitUntil(send(email, "").catch(() => fail()));
        return ok();
      }
    }
    if (action === "confirmar" || action === "redefinir") {
      if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token))
        return invalid();
      const hash = await digest(token),
        now = new Date().toISOString();
      if (action === "confirmar") {
        const { data } = await table()
          .select("pending")
          .eq("verify_hash", hash)
          .single();
        if (!data?.pending) return invalid();
        const result = await table()
          .update({ ...emptyVerify, ...emptyReset, email: data.pending })
          .eq("verify_hash", hash)
          .gt("verify_until", now)
          .select("user_id")
          .single();
        if (result.error?.code === "23505")
          return fail("Este endereço já está confirmado em outra conta.");
        return result.data ? ok() : invalid();
      }
      if (
        typeof password !== "string" ||
        password.length < 8 ||
        new TextEncoder().encode(password).length > 72
      )
        return fail("Use pelo menos 8 caracteres e até 72 bytes.");
      const { data } = await table()
        .update({ ...emptyReset, ...emptyVerify })
        .eq("reset_hash", hash)
        .gt("reset_until", now)
        .select("user_id")
        .single();
      if (!data) return invalid();
      const result = await admin.auth.admin.updateUserById(data.user_id, {
        password,
      });
      if (result.error)
        return fail(
          "Senha recusada. Solicite outro link e use uma senha diferente.",
        );
      return ok({ username: result.data.user.email?.split("@")[0] });
    }
    if (!session || typeof session !== "string") return fail();
    const {
      data: { user },
    } = await admin.auth.getUser(session);
    if (!user?.email) return fail("Entre novamente.");
    const id = user.id;
    if (action === "status") {
      const { data, error } = await table()
        .select("email,pending")
        .eq("user_id", id)
        .maybeSingle();
      return error ? fail() : ok(data || {});
    }
    if (action === "perfil") {
      if (
        typeof username !== "string" ||
        !/^[a-z0-9_]{3,24}$/.test(username) ||
        typeof display_name !== "string" ||
        !display_name.trim() ||
        display_name.length > 48
      )
        return fail("Confira o usuário e o nome.");
      const login = username + "@internal.invalid";
      if (login === user.email) {
        const { data } = await admin
          .from("profiles")
          .update({ display_name: display_name.trim() })
          .eq("id", id)
          .eq("username", username)
          .select("id")
          .single();
        return data ? ok() : fail();
      }
      const { error } = await admin.auth.admin.updateUserById(id, {
        email: login,
        email_confirm: true,
        user_metadata: { display_name: display_name.trim() },
      });
      return error ? fail("Usuário indisponível. Escolha outro.") : ok();
    }
    if (
      !["enviar", "remover", "excluir"].includes(action) ||
      typeof password !== "string" ||
      !password
    )
      return fail();
    if (action === "excluir" && username !== user.email.split("@")[0])
      return fail("Confira o usuário antes de excluir sua conta.");
    const check = client();
    const result = await check.auth.signInWithPassword({
      email: user.email,
      password,
    });
    if (result.data.user?.id !== id)
      return fail("Confira a senha atual ou tente novamente mais tarde.");
    await check.auth.signOut({ scope: "local" });
    if (action === "excluir") {
      // O único alvo permitido é o titular da sessão reautenticada.
      const { error } = await admin.auth.admin.deleteUser(id);
      return error
        ? fail("Não foi possível excluir a conta. Tente novamente.")
        : ok();
    }
    if (action === "remover") {
      const { error } = await table()
        .update({ ...emptyVerify, ...emptyReset, email: null })
        .eq("user_id", id);
      return error ? fail() : ok();
    }
    const { error } = await table().upsert(
      { user_id: id },
      { ignoreDuplicates: true },
    );
    if (error) return fail();
    return await send(email, user.email.split("@")[0], id);
  } catch {
    return fail();
  }
});
