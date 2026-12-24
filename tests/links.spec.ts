import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("confirmação de e-mail e uso único", async ({ page }) => {
  const token = process.env.TEST_VERIFY;
  test.skip(!token);
  for (const message of ["E-mail confirmado", "já utilizado"]) {
    await page.goto("/conta#confirmar=" + token);
    await page.getByRole("button", { name: "Confirmar e-mail" }).click();
    await expect(page.getByRole("status")).toContainText(message, {
      timeout: 15000,
    });
    await page.goto("about:blank");
  }
});
test("recuperar acesso com link de teste", async ({ page }) => {
  const token = process.env.TEST_RESET;
  const username = process.env.TEST_ACCOUNT || "";
  test.skip(!token || !/^qa_[a-f0-9]{14}$/.test(username));
  const password = randomUUID();
  for (const message of ["Senha alterada", "já utilizado"]) {
    await page.goto("/conta#redefinir=" + token);
    await page.locator("[name=password]").fill(password);
    await page.getByRole("button", { name: "Salvar nova senha" }).click();
    await expect(page.getByRole("status")).toContainText(message, {
      timeout: 15000,
    });
    await page.goto("about:blank");
  }
  await page.goto("/");
  await page.getByText("Entrar", { exact: true }).click();
  await page.locator("[name=username]").fill(username);
  await page.locator("[name=password]").fill(password);
  await page.locator("form .primary").click();
  await expect(page.locator(".account")).toHaveText("@" + username);
});
