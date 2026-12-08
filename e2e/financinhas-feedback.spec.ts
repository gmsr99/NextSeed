import { test, expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { hasCredentials, login, open, setFamily, setSpace } from "./helpers";

// I-53: inquéritos da Financinhas com a conta de demonstração (família fictícia).
// Uma aula de teste "por dar há 9 dias" dispara o I2 ao abrir a Financinhas,
// mas só se não houve outro inquérito nos últimos 7 dias (my_last_survey_at).
// No fim: aula de teste, estado e respostas apagados; espaços repostos.
test.skip(!hasCredentials, "sem credenciais da conta de demonstração");
test.skip(!!process.env.CI, "precisa da Keychain do Mac");
test.describe.configure({ mode: "serial" });

const prep = (mode: "aula" | "apagar") => execFileSync("node", ["scripts/e2e-financinhas-feedback.mjs", mode], { encoding: "utf8" });
test.afterAll(() => { prep("apagar"); });

/** Finge (só no browser) que não houve inquéritos esta semana. */
async function noRecentSurvey(page: Page) {
  await page.route("**/rest/v1/rpc/my_last_survey_at*", (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "null" }));
}
const freshSession = (page: Page) => page.evaluate(() => sessionStorage.removeItem("nexseed:fin-feedback-avaliado"));

test("com um inquérito há menos de 7 dias, não pergunta nada", async ({ page }) => {
  prep("aula");
  await login(page);
  await setFamily(page, true);
  await setSpace(page, "financinhas", true);
  await freshSession(page);
  await open(page, "/financinhas");
  await page.waitForTimeout(4000);
  await expect(page.getByText("A aula desta semana ficou por dar? O que aconteceu?")).toHaveCount(0);
});

test("I2: aula por dar há 9 dias → pergunta uma vez; 'Outra' abre o texto; fica guardado", async ({ page }) => {
  prep("aula");
  await noRecentSurvey(page);
  await login(page);
  await freshSession(page);
  await open(page, "/financinhas");
  const dlg = page.getByRole("dialog");
  await expect(dlg.getByText("A aula desta semana ficou por dar? O que aconteceu?")).toBeVisible({ timeout: 15_000 });
  await expect(dlg.getByRole("button", { name: "Continuar" })).toBeDisabled();
  await dlg.getByRole("button", { name: "Outra" }).click();
  await dlg.getByRole("button", { name: "Continuar" }).click();
  await expect(dlg.getByText("Não escrevas nomes nem dados das crianças.")).toBeVisible();
  await dlg.getByRole("textbox").fill("Teste automático: fomos à praia 🏖️ e d'avó");
  await dlg.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByText("Obrigado. É com isto que melhoramos a Financinhas.")).toBeVisible();

  // Volta a abrir noutra sessão: já não pergunta (uma vez por aula)
  await page.waitForTimeout(2500);
  await freshSession(page);
  await page.reload();
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(3500);
  await expect(page.getByText("A aula desta semana ficou por dar? O que aconteceu?")).toHaveCount(0);
});

test("'Agora não' fecha sem penalização e não volta", async ({ page }) => {
  prep("aula");
  await noRecentSurvey(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await login(page);
  await freshSession(page);
  await open(page, "/financinhas");
  const dlg = page.getByRole("dialog");
  await expect(dlg.getByText("A aula desta semana ficou por dar?")).toBeVisible({ timeout: 15_000 });
  await dlg.getByRole("button", { name: "Agora não" }).click();
  await expect(dlg).toHaveCount(0);
  await freshSession(page);
  await page.reload();
  await page.waitForTimeout(3500);
  await expect(page.getByText("A aula desta semana ficou por dar?")).toHaveCount(0);
});

test("equipa: a página do feedback abre (e repor a conta)", async ({ page }) => {
  await login(page);
  await page.goto("/equipa/financinhas");
  await expect(page).not.toHaveURL(/equipa\/financinhas/, { timeout: 15_000 });
  await page.route("**/rest/v1/team_admins*", async (route) => {
    const single = (route.request().headers()["accept"] ?? "").includes("vnd.pgrst.object");
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(single ? { user_id: "equipa" } : [{ user_id: "equipa" }]) });
  });
  await open(page, "/equipa/financinhas");
  await expect(page.getByRole("heading", { name: "Feedback da Financinhas" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Exportar CSV" })).toBeVisible();
  await page.unroute("**/rest/v1/team_admins*");
  await setSpace(page, "financinhas", false);
  await setFamily(page, false);
});

// ─── I1 · depois da aula (pendente da noite 2) ──────────────────────────────
const trilho = (n: number) => execFileSync("node", ["scripts/e2e-financinhas-feedback.mjs", "trilho", String(n)], { encoding: "utf8" });

async function markGiven(page: Page) {
  await open(page, "/financinhas");
  const btn = page.getByRole("button", { name: "Marcar como dada" });
  await expect(btn).toBeVisible({ timeout: 20_000 });
  await btn.click();
  await expect(page.getByText("Aula marcada como dada").first()).toBeVisible();
}
const i1 = (page: Page) => page.getByText("Como ficou a criança durante a aula?");

test("I1: com um inquérito há menos de 7 dias, marcar a aula não pergunta", async ({ page }) => {
  prep("apagar");
  trilho(1);
  await login(page);
  await setFamily(page, true);
  await setSpace(page, "financinhas", true);
  await markGiven(page);
  await page.waitForTimeout(4000);
  await expect(i1(page)).toHaveCount(0);
});

test("I1: pergunta na 1.ª e na 3.ª aula dada, não na 2.ª (1 em cada 2)", async ({ page }) => {
  prep("apagar");
  await noRecentSurvey(page);
  await login(page);
  // 1.ª aula dada → pergunta (cartão no canto)
  trilho(1);
  await markGiven(page);
  await expect(i1(page)).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: "Muito envolvida" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Certa" }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByRole("button", { name: "Continuar" }).click(); // o momento é opcional
  await expect(page.getByText("Obrigado. É com isto que melhoramos a Financinhas.")).toBeVisible();
  // 2.ª aula dada → não pergunta
  trilho(2);
  await markGiven(page);
  await page.waitForTimeout(4000);
  await expect(i1(page)).toHaveCount(0);
  // 3.ª aula dada → pergunta outra vez
  trilho(3);
  await markGiven(page);
  await expect(i1(page)).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: "Agora não" }).click();
  await expect(i1(page)).toHaveCount(0);
});

test("I1: repor a conta de demonstração", async ({ page }) => {
  prep("apagar");
  await login(page);
  await setSpace(page, "financinhas", false);
  await setFamily(page, false);
});
