import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";

async function register(page: Page) {
  const username = "qa_" + randomUUID().replaceAll("-", "").slice(0, 14);
  console.log(username);
  await page.goto("/#perfil");
  await page.getByText("Entrar", { exact: true }).click();
  await page.getByText("Criar uma conta").click();
  await page.locator("[name=username]").fill(username);
  await page.locator("[name=password]").fill(randomUUID());
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page.locator(".account")).toHaveText("@" + username, {
    timeout: 15000,
  });
  return username;
}
test("qualquer participante pode desfazer a amizade", async ({
  page,
  browser,
}) => {
  test.skip(!process.env.TEST_SIGNUP);
  test.setTimeout(120000);
  const other = await browser.newPage({
    baseURL: test.info().project.use.baseURL,
    viewport: { width: 390, height: 840 },
  });
  try {
    const sender = await register(page),
      recipient = await register(other);
    for (const actor of [other, page]) {
      await page.getByLabel("Buscar amigo").fill(recipient);
      await page.getByText("Adicionar", { exact: true }).click();
      await expect(
        page.locator("article").filter({ hasText: recipient }),
      ).toContainText("Enviado");
      await other.reload();
      await other.getByText("Aceitar", { exact: true }).click();
      await expect(
        other.getByLabel("Desfazer amizade com @" + sender),
      ).toBeVisible();
      await page.reload();
      await expect(
        page.getByLabel("Desfazer amizade com @" + recipient),
      ).toBeVisible();
      const button = actor.getByRole("button", { name: /Desfazer amizade/ });
      actor.once("dialog", (d) => d.dismiss());
      await button.click();
      await expect(button).toBeVisible();
      actor.once("dialog", (d) => d.accept());
      await button.click();
      await expect(actor.getByText(/Amizade com @.* desfeita/)).toBeVisible();
      for (const client of [other, page]) {
        await client.reload();
        await expect(client.getByText("1 desbloqueado")).toBeVisible();
        await client
          .getByLabel("Buscar amigo")
          .fill(client === page ? recipient : sender);
        await expect(
          client.getByText("Adicionar", { exact: true }),
        ).toBeVisible();
      }
    }
  } finally {
    await other.close();
  }
});
