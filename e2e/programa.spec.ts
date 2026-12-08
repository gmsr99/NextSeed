import { test, expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { hasCredentials, login, open } from "./helpers";

// I-51: programa de arranque com uma inscrição de TESTE na família fictícia da
// conta de demonstração, criada e apagada pelo scripts/e2e-programa.mjs (só
// depois da migração 051). No fim, a inscrição e as respostas são apagadas.
test.skip(!hasCredentials, "sem credenciais da conta de demonstração");
// Os scripts de preparação usam a Keychain do Mac: não correm no CI
test.skip(!!process.env.CI, "precisa da Keychain do Mac");
test.describe.configure({ mode: "serial" });

const programa = (mode: "aberta" | "prazo" | "apagar") =>
  execFileSync("node", ["scripts/e2e-programa.mjs", mode], { encoding: "utf8" });

const card = (page: Page) => page.getByTestId("programa-cartao");

test.afterAll(() => { programa("apagar"); });

test("família fora do programa: não vê o cartão", async ({ page }) => {
  programa("apagar");
  await login(page);
  await open(page, "/");
  await expect(page.getByRole("heading", { name: /Hoje|A próxima semana/ })).toBeVisible();
  await expect(card(page)).toHaveCount(0);
});

test("ronda aberta (telemóvel): o Hoje fica no primeiro ecrã; responder faz o cartão desaparecer", async ({ page }) => {
  programa("aberta");
  await page.setViewportSize({ width: 375, height: 812 });
  await login(page);
  await open(page, "/");
  await expect(card(page)).toBeVisible({ timeout: 15_000 });
  await expect(card(page).getByRole("heading", { name: "Como correu este mês?" })).toBeVisible();
  await expect(card(page)).toContainText("São 3 minutos. É com as tuas respostas que decidimos o que melhorar a seguir, e é isto que mantém o teu preço do programa no próximo mês.");
  // o Hoje continua no primeiro ecrã e vem antes do cartão
  const hoje = page.getByRole("heading", { name: /Hoje|A próxima semana/ });
  const hb = await hoje.boundingBox();
  const cb = await card(page).boundingBox();
  expect(hb!.y).toBeLessThan(812);
  expect(hb!.y).toBeLessThan(cb!.y);

  await card(page).getByRole("button", { name: "Responder agora" }).click();
  const dlg = page.getByRole("dialog");
  await dlg.getByRole("button", { name: "Bastante" }).click();
  await dlg.getByRole("button", { name: "Continuar" }).click();
  await dlg.getByText("Plano semanal").click();
  await dlg.getByText("Diário").click();
  await dlg.getByRole("button", { name: "Continuar" }).click();
  await dlg.getByRole("radio", { name: "8" }).click();
  await dlg.getByRole("button", { name: "Continuar" }).click();
  await expect(dlg.getByText("Não escrevas nomes nem dados das crianças; basta dizeres o que aconteceu.")).toBeVisible();
  await dlg.getByRole("textbox").fill("Teste automático: mais ideias para dias de chuva ☔");
  await dlg.getByRole("button", { name: "Continuar" }).click();
  await dlg.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByText("Obrigado. Lemos tudo. O preço do programa mantém-se no próximo mês.")).toBeVisible();
  await expect(card(page)).toHaveCount(0, { timeout: 10_000 });
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(card(page)).toHaveCount(0);
});

test("prazo passado (computador): a mensagem aparece uma vez", async ({ page }) => {
  programa("prazo");
  await login(page);
  await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("nexseed:programa:")).forEach((k) => localStorage.removeItem(k)));
  await open(page, "/");
  await expect(card(page)).toContainText("Este mês não recebemos as tuas respostas, por isso o próximo mês já vai ao preço normal. Continuas com tudo: o teu plano, o teu portefólio e os teus registos. Se quiseres, responde na mesma; ajuda-nos muito.", { timeout: 15_000 });
  await expect(card(page).getByRole("button", { name: "Responder agora" })).toBeVisible();
  await page.reload();
  await page.waitForLoadState("networkidle");
  await expect(card(page)).toHaveCount(0);
});

test("página da equipa: só a equipa abre", async ({ page }) => {
  await login(page);
  await page.goto("/equipa/programa");
  await expect(page).toHaveURL(/\/$/, { timeout: 15_000 });
  // a equipa (simulada no browser; a RLS no servidor não muda)
  await page.route("**/rest/v1/team_admins*", async (route) => {
    const single = (route.request().headers()["accept"] ?? "").includes("vnd.pgrst.object");
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(single ? { user_id: "equipa" } : [{ user_id: "equipa" }]) });
  });
  await open(page, "/equipa/programa");
  await expect(page.getByRole("heading", { name: "Programa de arranque" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Resumo por ronda" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Exportar CSV" })).toBeVisible();
});
