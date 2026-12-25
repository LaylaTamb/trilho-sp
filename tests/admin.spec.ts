import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { url, key } from "../app/config";

test("visitante não vê Administração no perfil público", async ({ page }) => {
  await page.goto("/#perfil/fallayffell");
  await expect(page.locator(".profile-id")).toContainText("@fallayffell");
  await expect(page.locator(".admin-box")).toHaveCount(0);
  const guest = createClient(url, key, { auth: { persistSession: false } });
  const result = await guest.rpc("read_admin_panel", {
    term: "",
    ordering: "newest",
    page_no: 1,
  });
  expect(result.error?.code).toBe("42501");
  expect(result.data).toBeNull();
});

test("conta comum não recebe dados do painel, mesmo com o nome de exibição da titular", async ({
  page,
}) => {
  test.skip(!process.env.TEST_SIGNUP);
  const username = "qa_" + randomUUID().replaceAll("-", "").slice(0, 14),
    password = randomUUID();
  console.log(username);
  await page.goto("/#perfil");
  await page.getByText("Entrar", { exact: true }).click();
  await page.getByText("Criar uma conta").click();
  await page.locator("[name=username]").fill(username);
  await page.locator("[name=display]").fill("fallayffell");
  await page.locator("[name=password]").fill(password);
  const check = page.waitForResponse(
    (r) =>
      r.url().endsWith("/rpc/read_admin_panel") &&
      r.request().method() === "POST",
  );
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page.locator(".account")).toHaveText("@" + username, {
    timeout: 15000,
  });
  const user = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  try {
    expect((await check).ok()).toBeTruthy();
    await expect(page.locator(".admin-box")).toHaveCount(0);
    await page.goto("/#perfil/fallayffell");
    await expect(page.locator(".profile-id")).toContainText("@fallayffell");
    await expect(page.locator(".admin-box")).toHaveCount(0);
    const login = await user.auth.signInWithPassword({
      email: username + "@internal.invalid",
      password,
    });
    expect(login.error).toBeNull();
    for (const page_no of [0, 1]) {
      const result = await user.rpc("read_admin_panel", {
        term: "",
        ordering: "visits",
        page_no,
      });
      expect(result.error).toBeNull();
      expect(result.data).toBeNull();
    }
  } finally {
    await user.auth.signOut({ scope: "local" });
    await page.goto("/#perfil");
    await page.getByText("Editar perfil", { exact: true }).click();
    await page.getByText("Excluir conta", { exact: true }).click();
    await page.locator(".delete-account [name=password]").fill(password);
    page.once("dialog", (d) => d.accept());
    await page.getByText("Excluir definitivamente", { exact: true }).click();
    await expect(page.getByText("Entrar ou criar conta")).toBeVisible({
      timeout: 15000,
    });
  }
});
