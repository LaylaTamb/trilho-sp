import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { stationStats } from "../app/station-stats";
import { openNetwork, progress } from "../app/data";
import snapshot from "../data/network.json";
test("notas de estações abertas, incluindo zero e meias estrelas", () => {
  const stations = ["a", "b", "c", "d"].map((id) => ({ id }));
  const stats = stationStats(
    stations,
    [0, 2.5, 5, null, 4].map((rating, i) => ({
      rating,
      visited: true,
      station_id: "abcde"[i],
    })),
  );
  expect(stats).toEqual({
    visits: 4,
    total: 4,
    count: 3,
    mean: "2,50",
    bins: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
  });
  expect(stationStats(stations, []).mean).toBe("—");
});
test("conexões futuras não ativam linhas", () => {
  const open = openNetwork(snapshot);
  expect(open.stations).toHaveLength(186);
  const transfer = snapshot.links.find(
    (x) => x.planned && open.links.some((l) => l.station_id === x.station_id),
  )!;
  const visits = new Set([transfer.station_id]);
  expect(progress(open.links, visits, transfer.line_id)).toBe(0);
  expect(open.links.filter((l) => l.line_id === 2)).toHaveLength(14);
});
for (const width of [1320, 390])
  test("navegação " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 820 });
    page.on("pageerror", (e) => console.log(e.message));
    await page.goto("/");
    await expect(page.locator(".stop").first()).toBeVisible();
    await page.waitForTimeout(2200);
    await page.screenshot({ path: "test-results/map" + width + ".png" });
    await expect(page.locator(".stop.future").first()).not.toHaveClass(
      /leaflet-interactive/,
    );
    await expect(page.locator(".stop.future").first()).not.toHaveAttribute(
      "tabindex",
      "0",
    );
    await page.getByTitle("Ativar modo claro").click();
    await page.reload();
    await expect(page.getByTitle("Ativar modo escuro")).toBeVisible();
    await page.getByRole("searchbox").fill("Brasilândia");
    await expect(page.locator("aside .station").first()).toBeDisabled();
    await page.getByRole("searchbox").fill("Tucuruvi");
    await page.locator("aside .station").first().click();
    await page.getByText("Detalhes").click();
    await expect(page.locator("h1")).toHaveText("Tucuruvi");
    await expect(page.locator(".service-row")).toContainText("Pública");
    await expect(page.locator(".facilities")).toContainText("Semienterrada");
    await expect(page.locator(".facilities > div")).toHaveCount(6);
    await expect(page.locator(".editor,textarea")).toHaveCount(0);
    await expect(page.getByText("Mural")).toHaveCount(0);
    await page.getByRole("button", { name: "Voltar" }).click();
    await expect(page.locator(".modal h1")).toHaveText("Tucuruvi");
    await page.getByLabel("Fechar").click();
    await page.goto("/#estacao/sp18");
    await expect(page.locator(".service-row")).toHaveCount(2);
    await expect(page.locator(".station-facts")).toContainText(
      "Dentro e fora da catraca",
    );
    await expect(page.locator(".station-facts")).toContainText("BYD SkyRail");
    await expect(page.locator(".station-facts")).toContainText("ViaMobilidade");
    await expect(page.locator(".station-facts")).toContainText("Monotrilho");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.screenshot({
      path: "test-results/ficha" + width + ".png",
      fullPage: true,
    });
    await expect(page.getByRole("checkbox")).toHaveCount(0);
    await page.goto("/#estacao/sp169");
    await expect(page.locator(".facilities")).not.toContainText(
      /Extensão da plataforma|Número de vias/,
    );
    await page.getByText("Lista", { exact: true }).click();
    await page.screenshot({ path: "test-results/list" + width + ".png" });
    await page.getByLabel("Filtrar linha").selectOption("2");
    await expect(page.locator(".station-groups h2 small")).toHaveText("0 / 14");
    await expect(page.locator(".station:enabled")).toHaveCount(14);
    await page.getByLabel("Filtrar linha").selectOption("6");
    await expect(page.locator(".station")).toHaveCount(15);
    await expect(page.locator(".station").first()).toBeDisabled();
    const [first, second] = await page
      .locator(".station")
      .evaluateAll((nodes) =>
        nodes.slice(0, 2).map((node) => node.getBoundingClientRect().top),
      );
    expect(first).toBe(second);
    await page.locator("nav").getByText("Linhas").click();
    await expect(page.locator(".ranking")).toHaveCount(15);
    await page.screenshot({ path: "test-results/rank" + width + ".png" });
    const tops = await page
      .locator(".ranking")
      .evaluateAll((nodes) =>
        nodes.slice(0, 2).map((node) => node.getBoundingClientRect().top),
      );
    expect(tops[0]).toBe(tops[1]);
    await page.locator(".ranking").first().click();
    await page.getByLabel("3,5 estrelas", { exact: true }).click();
    await expect(page.locator("output")).toHaveText("3,5 / 5");
    await page.screenshot({ path: "test-results/rate" + width + ".png" });
    await page.getByLabel("Fechar").click();
    await page.locator("nav").getByText("Frotas").click();
    await expect(page.locator(".train")).toHaveCount(12);
    for (const period of ["Atuais", "Históricas"]) {
      await page.getByRole("button", { name: new RegExp(period) }).click();
      await expect(page.locator(".train")).toHaveCount(
        period === "Atuais" ? 12 : 5,
      );
      await page.locator(".train-photo img").evaluateAll(async (photos) => {
        await Promise.all(
          photos.map((el) => {
            const img = el as HTMLImageElement;
            img.loading = "eager";
            return img.decode();
          }),
        );
      });
      await page.screenshot({
        path: "test-results/frotas" + period + width + ".png",
      });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      await page.locator(".train-photo").first().click();
      await expect(page.locator("dialog[open]")).toHaveCount(1);
      await page.getByRole("button", { name: "Fechar foto" }).click();
    }
    await page.getByLabel("Filtrar frotas por linha").selectOption("5");
    await expect(page.locator(".train h2")).toHaveText("Frota F");
    await page.getByRole("button", { name: /Atuais/ }).click();
    await expect(page.locator(".train h2")).toHaveText("Frota P");
    await page.locator("nav").getByText("Perfil").click();
    await expect(page.locator("footer")).toContainText("@fallayffell");
    await page.getByText("Termos de uso e privacidade").click();
    await expect(page.locator("footer .terms")).not.toContainText(/supabase/i);
    await page.locator("footer").getByText("@fallayffell").click();
    await expect(page).toHaveURL(/#perfil\/fallayffell$/);
    await page.goto("/#estacao/sp300");
    await expect(page.locator(".editor")).toHaveCount(0);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    expect((await page.request.get("/api/card")).status()).toBe(401);
  });
test("conta temporária", async ({ page }) => {
  test.skip(!process.env.TEST_SIGNUP);
  const name = "qa_" + randomUUID().replaceAll("-", "").slice(0, 14);
  console.log(name);
  page.on("pageerror", (e) => console.log(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) console.log(r.status(), r.url().split("?")[0]);
  });
  await page.goto("/");
  await page.getByText("Entrar", { exact: true }).click();
  await page.getByText("Criar uma conta").click();
  await page.locator("[name=username]").fill(name);
  const password = randomUUID();
  await page.locator("[name=password]").fill(password);
  await page.getByLabel("Mostrar senha").click();
  await expect(page.locator("[name=password]")).toHaveAttribute("type", "text");
  await page.getByLabel("Ocultar senha").click();
  await expect(page.locator("[name=password]")).toHaveAttribute(
    "type",
    "password",
  );
  await page.getByRole("button", { name: "Criar conta" }).click();
  await expect(page.locator(".account")).toBeVisible({ timeout: 15000 });
  await page.locator("nav").getByText("Lista").click();
  await page.locator(".station").first().click();
  await page.getByRole("checkbox").check();
  await page.getByLabel("0 estrelas", { exact: true }).click();
  await page.getByLabel("2,5 estrelas", { exact: true }).click();
  await page.locator("textarea").fill("Teste temporário");
  await page.getByText("Detalhes").click();
  await expect(page.getByText("Minha visita")).toHaveCount(0);
  await expect(page.locator("textarea")).toHaveCount(0);
  await page.getByRole("button", { name: "Voltar", exact: true }).click();
  await expect(page.locator("textarea")).toHaveValue("Teste temporário");
  await expect(page.getByRole("checkbox")).toBeChecked();
  await page.getByText("Salvar", { exact: true }).click();
  await expect(page.getByText("Salvo!")).toBeVisible();
  await expect(page.locator("article").filter({ hasText: name })).toContainText(
    "Teste temporário",
  );
  await expect(page.locator("article").filter({ hasText: name })).toContainText(
    "2,5",
  );
  await page.getByText("Detalhes").click();
  await expect(page.locator("body")).not.toContainText("Teste temporário");
  await expect(page.locator("textarea,.editor")).toHaveCount(0);
  await page.locator("nav").getByText("Linhas").click();
  await page.locator(".ranking").first().click();
  await page.getByLabel("4,5 estrelas", { exact: true }).click();
  await page.getByText("Salvar", { exact: true }).click();
  await expect(page.getByText("Salvo!")).toBeVisible();
  await expect(page.locator("article").first()).toContainText("4,5");
  await page.getByLabel("Fechar").click();
  await page.locator("nav").getByText("Perfil").click();
  await expect(page.getByText("1 desbloqueado")).toBeVisible();
  await page.getByText("Escolher favoritas").click();
  await page.getByLabel("Linha favorita").selectOption("2");
  await page.getByLabel("Estação favorita").selectOption("sp71");
  await page.getByText("Salvar favoritas").click();
  await expect(page.locator(".favorites dd").first()).toContainText("Verde");
  await page.reload();
  await expect(page.locator(".favorites")).toContainText(
    "Palmeiras-Barra Funda",
  );
  const download = page.waitForEvent("download", { timeout: 15000 });
  await page.getByText("Compartilhar card").click();
  await (await download).saveAs("test-results/card.png");
  expect(
    await (await import("sharp")).default("test-results/card.png").metadata(),
  ).toMatchObject({ width: 1080, height: 1920, format: "png" });
  const nextName = "qa_" + randomUUID().replaceAll("-", "").slice(0, 14);
  console.log(nextName);
  await page.getByText("Editar perfil", { exact: true }).click();
  await page.locator("[name=display]").fill("Perfil temporário");
  await page.locator("[name=username]").fill(nextName);
  await page.getByText("Salvar perfil").click();
  await expect(page.locator(".account")).toHaveText("@" + nextName, {
    timeout: 15000,
  });
  await expect(
    page.getByRole("heading", { name: "Perfil temporário" }),
  ).toBeVisible();
  await page.getByTitle("Sair").click();
  await page.goto("/#perfil/" + nextName);
  await expect(page.locator(".favorites")).toContainText(
    "Palmeiras-Barra Funda",
  );
  await expect(page.getByText("Editar favoritas")).toHaveCount(0);
  await page.goto("/#perfil");
  await page.getByText("Entrar", { exact: true }).click();
  await page.getByText("Esqueci minha senha").click();
  await expect(
    page.getByRole("heading", { name: "Recuperar conta" }),
  ).toBeVisible();
  await page.getByText("Voltar para entrar").click();
  await page.locator("[name=username]").fill(nextName);
  await page.locator("[name=password]").fill(password);
  await page.locator("form .primary").click();
  await expect(page.locator(".account")).toHaveText("@" + nextName);
  await expect(page.getByText("1 desbloqueado")).toBeVisible();
});
test("lista offline", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.locator(".stop").first().waitFor();
  await page.waitForTimeout(2500);
  await context.setOffline(true);
  await page.reload();
  await page.locator("nav").getByText("Lista").click({ timeout: 8000 });
  await expect(page.locator(".station").first()).toBeVisible();
});
