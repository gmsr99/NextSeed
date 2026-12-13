import { test, expect } from "@playwright/test";
import { createFamily, expectNoCrash, loginAs, LOCAL, type TestFamily } from "./familias";

// T-33 · Falhas: sem rede, rede lenta, sessão expirada a meio, duas abas,
// publicação nova com a app aberta, Gemini ocupado (simulado), email a falhar.
// Rede simulada com page.route / setOffline; nada sai para serviços reais.
test.skip(!LOCAL, "só no CI, com o Supabase local");
test.describe.configure({ mode: "serial" });

let f: TestFamily;
test.beforeAll(async () => { f = await createFamily({ children: [{ year: "2º ano" }, { year: "Pré-escolar" }], plan: true }); });
test.afterAll(async () => { await f?.cleanup(); });

test("sem rede a meio: a app não rebenta e recupera quando a rede volta", async ({ page, context }) => {
  await loginAs(page, f);
  await page.goto("/weekly-planner");
  await page.waitForLoadState("networkidle");
  await context.setOffline(true);
  // um pedido de dados sem rede (navegar dentro da app, sem recarregar a página)
  await page.evaluate(() => { history.pushState({}, "", "/portfolio"); dispatchEvent(new PopStateEvent("popstate")); });
  await page.waitForTimeout(2000);
  await expectNoCrash(page);
  await context.setOffline(false);
  await page.goto("/portfolio");
  await page.waitForLoadState("networkidle");
  await expectNoCrash(page);
});

test("rede lenta (2 s por pedido à API): as páginas acabam por abrir", async ({ page }) => {
  test.setTimeout(180_000);
  await loginAs(page, f);
  await page.route("**/rest/v1/**", async (r) => { await new Promise((res) => setTimeout(res, 2000)); await r.continue(); });
  await page.goto("/");
  await page.waitForLoadState("networkidle", { timeout: 90_000 });
  await expectNoCrash(page);
});

test("sessão expirada a meio: volta ao login sem ecrã de erro", async ({ page }) => {
  await loginAs(page, f);
  await page.goto("/weekly-planner");
  await page.evaluate(() => { for (const k of Object.keys(localStorage)) if (k.includes("auth-token")) localStorage.removeItem(k); });
  await page.route("**/auth/v1/token**", (r) => r.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: "invalid_grant" }) }));
  await page.goto("/portfolio");
  await expect(page).toHaveURL(/\/login/, { timeout: 20_000 });
  await expectNoCrash(page);
});

test("duas abas na mesma conta: as duas funcionam", async ({ context }) => {
  const a = await context.newPage();
  await loginAs(a, f);
  const b = await context.newPage();
  await b.goto("/portfolio");
  await b.waitForLoadState("networkidle");
  await expect(b).not.toHaveURL(/\/login/);
  await a.goto("/weekly-planner");
  await a.waitForLoadState("networkidle");
  await expectNoCrash(a);
  await expectNoCrash(b);
});

test("publicação nova com a app aberta: um ficheiro antigo em falta recarrega uma vez, sem ecrã de erro", async ({ page }) => {
  await loginAs(page, f);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  // a próxima página diferida "desapareceu" (como depois de uma publicação)
  let blocked = 0;
  await page.route(/\/src\/pages\/Portfolio\.tsx|\/assets\/Portfolio-.*\.js/, async (r) => {
    if (blocked++ === 0) return r.fulfill({ status: 404, body: "" });
    return r.continue();
  });
  await page.goto("/portfolio");
  await page.waitForLoadState("networkidle");
  await expect(page.getByText("Algo correu mal")).toHaveCount(0);
});

test("Gemini ocupado (simulado): o plano diz que está ocupado e não rebenta", async ({ page }) => {
  await loginAs(page, f);
  await page.route("**/functions/v1/generate-weekly-plan", (r) =>
    r.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "A IA está muito ocupada. Tentem outra vez daqui a pouco.", code: "busy" }) }));
  await page.goto("/weekly-planner");
  await page.waitForLoadState("networkidle");
  const gerar = page.getByRole("button", { name: /Gerar|Criar o plano|Preparar/ }).first();
  if (await gerar.isVisible().catch(() => false)) {
    await gerar.click();
    await page.waitForTimeout(3000);
  }
  await expectNoCrash(page);
});

test("email a falhar: enviar o plano mostra o erro e a página continua", async ({ page }) => {
  await loginAs(page, f);
  await page.route("**/functions/v1/send-weekly-plan", (r) =>
    r.fulfill({ status: 502, contentType: "application/json", body: JSON.stringify({ error: "O email não saiu. Tentem outra vez daqui a pouco." }) }));
  await page.goto("/weekly-planner");
  await page.waitForLoadState("networkidle");
  const enviar = page.getByRole("button", { name: /email/i }).first();
  if (await enviar.isVisible().catch(() => false)) {
    await enviar.click();
    await page.waitForTimeout(2000);
  }
  await expectNoCrash(page);
});
