import { test, type Page } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { hasCredentials, login, open } from "./helpers";

// M2 (noite 4) · Capturas do Planeador antes e depois do polimento, com a conta
// de demonstração (família fictícia). Só corre com PLANEADOR_CAPTURAS=antes|depois.
//   PLANEADOR_CAPTURAS=antes npx playwright test e2e/planeador-capturas.spec.ts
const fase = process.env.PLANEADOR_CAPTURAS;
test.skip(!hasCredentials || !fase, "só para gerar as capturas da spec do polimento do Planeador");

/** Vai para a semana de 7 dez 2026 (plano guardado da conta de demonstração). */
async function semanaComPlano(page: Page) {
  for (let i = 0; i < 6; i++) {
    if (await page.getByText(/7 dez|7 de dezembro/i).first().isVisible().catch(() => false)) break;
    const back = page.getByRole("button", { name: /Semana anterior|Voltar ao formulário|Ajustar|Editar|Regenerar/ }).first();
    if (!(await back.isVisible().catch(() => false))) break;
    await back.click();
    await page.waitForTimeout(800);
  }
}

for (const [w, h, tag] of [[375, 812, "375"], [1280, 800, "computador"]] as const) {
  test(`planeador ${tag}`, async ({ page }) => {
    test.setTimeout(300_000);
    const dir = `docs/ux/planeador/${fase}/${tag}`;
    mkdirSync(dir, { recursive: true });
    await page.setViewportSize({ width: w, height: h });
    await login(page);

    await open(page, "/weekly-planner", { tour: true });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${dir}/1-abrir.jpg`, type: "jpeg", quality: 55 });
    await semanaComPlano(page);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${dir}/2-semana-7-dez.jpg`, type: "jpeg", quality: 55 });
    await page.screenshot({ path: `${dir}/3-semana-7-dez-inteira.jpg`, type: "jpeg", quality: 45, fullPage: true });

    // Sem crianças: só neste browser, a lista de crianças chega vazia
    await page.route("**/rest/v1/children*", (route) =>
      route.request().method() === "GET" ? route.fulfill({ status: 200, contentType: "application/json", body: "[]" }) : route.continue());
    await open(page, "/weekly-planner", { tour: true });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${dir}/4-sem-criancas.jpg`, type: "jpeg", quality: 55 });
  });
}
