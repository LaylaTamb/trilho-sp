import { test, expect, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
async function register(page: Page, display: string) {
  const username = "qa_" + randomUUID().replaceAll("-", "").slice(0, 14),
    password = randomUUID();
  console.log(username);
  await page.goto("/#perfil");
  await page.getByText("Entrar", { exact: true }).click();
  await page.getByText("Criar uma conta").click();
  await page.locator("[name=username]").fill(username);
  await page.locator("[name=display]").fill(display);
  await page.locator("[name=password]").fill(password);
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page.locator(".account")).toHaveText("@" + username, {
    timeout: 15000,
  });
  return { username, password };
}
async function removeAccount(page: Page, password: string) {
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
test("avatares, grupos por convite e sucessão", async ({ page, browser }) => {
  test.skip(!process.env.TEST_SIGNUP);
  test.setTimeout(150000);
  const other = await browser.newPage({
    baseURL: test.info().project.use.baseURL,
    viewport: { width: 390, height: 844 },
  });
  const owner = await register(page, "Lia"),
    member = await register(other, "Joana");
  await other.getByLabel("Editar avatar").click();
  await other.getByLabel("Cachorrinho").click();
  await other.getByLabel("Cor do bichinho #ffad54").click();
  await other.getByLabel("Cor do fundo #c5a2ff").click();
  await other.screenshot({ path: "test-results/avatar.png" });
  await other.getByText("Salvar avatar").click();
  await expect(
    other.locator(".profile-id .pet circle").first(),
  ).toHaveAttribute("fill", "#c5a2ff");
  await page.goto("/#grupos");
  for (const name of ["Rolê de domingo", "Último vagão"]) {
    await page.locator(".top .primary").click();
    await page.getByLabel("Nome do grupo").fill(name);
    await page.locator("dialog .primary").click();
    await expect(page.locator(".hero h2")).toHaveText(name);
  }
  await expect(page.locator(".groups button")).toHaveCount(2);
  for (let turn = 0; turn < 2; turn++) {
    await page.locator(".hero").getByText("Convidar").click();
    await page.getByLabel("Buscar pessoa").fill(member.username);
    await page
      .locator(".entry")
      .filter({ hasText: member.username })
      .getByText("Convidar")
      .click();
    await expect(
      page.getByText("Convite enviado", { exact: true }),
    ).toBeVisible();
    await page.getByLabel("Fechar").click();
    await other.goto("/#grupos");
    await other.reload();
    await expect(other.locator(".top .number")).toHaveText("1");
    await expect(other.locator(".hero")).toHaveCount(0);
    await other.locator(".top .outline").click();
    await other.getByText("Aceitar").click();
    await expect(other.locator("button.row")).toHaveCount(2);
    await expect(other.getByText("Gerenciar")).toHaveCount(0);
    await other.getByLabel("Comparar por linha").selectOption("2");
    await expect(other.locator(".bar")).toContainText("14 estações");
    await other.locator(".row.me").click();
    await expect(other.locator("dialog .line")).toHaveCount(15);
    await other.getByLabel("Fechar").click();
    await other.screenshot({ path: "test-results/grupos-mobile.png" });
    await page.reload();
    await page.locator(".group").filter({ hasText: "Último vagão" }).click();
    await expect(page.locator("button.row")).toHaveCount(2);
    await expect(
      page
        .locator("button.row")
        .filter({ hasText: member.username })
        .locator("circle")
        .first(),
    ).toHaveAttribute("fill", "#c5a2ff");
    await page.screenshot({ path: "test-results/grupos-desktop.png" });
    if (turn === 0) {
      await page.getByText("Gerenciar").click();
      await page.getByText("Remover", { exact: true }).click();
      await page.getByText("Remover do grupo").click();
      await expect(page.locator("button.row")).toHaveCount(1);
    }
  }
  await removeAccount(page, owner.password);
  await other.reload();
  await expect(other.getByText("Gerenciar")).toBeVisible();
  await expect(other.locator("button.row")).toHaveCount(1);
  await removeAccount(other, member.password);
  await other.close();
});
