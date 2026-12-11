import { test, expect } from "@playwright/test";
import { autoDismissOverlays, skipTours } from "../helpers";

// T-33 · Só leitura em nexseed.pt com a conta de demonstração (família
// fictícia): abre as páginas principais, sem escrever nada, e confirma que
// não há ecrã de erro nem avisos da Política de Segurança de Conteúdo (CSP).
// Corre no CI noturno (segredos E2E_EMAIL e E2E_PASSWORD) e à mão.
const ok = !!process.env.E2E_EMAIL && !!process.env.E2E_PASSWORD && /nexseed\.pt/.test(process.env.E2E_BASE_URL ?? "");
test.skip(!ok, "precisa de E2E_BASE_URL=https://nexseed.pt e da conta de demonstração");

const PAGES = ["/", "/weekly-planner", "/roteiro-anual", "/activities", "/portfolio", "/reports", "/financinhas", "/agenda/propor", "/settings", "/ajuda", "/para-ti"];

test("páginas principais abrem sem erro e sem avisos da CSP", async ({ page }) => {
  test.setTimeout(240_000);
  const csp: string[] = [];
  page.on("console", (m) => { const t = m.text(); if (/Content Security Policy|Content-Security-Policy/i.test(t)) csp.push(t.slice(0, 200)); });
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(process.env.E2E_EMAIL!);
  await page.locator("#login-password").fill(process.env.E2E_PASSWORD!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
  for (const p of PAGES) {
    await page.goto(p);
    await page.waitForLoadState("networkidle");
    await expect(page.getByText("Algo correu mal"), p).toHaveCount(0);
  }
  expect(csp, "avisos da CSP").toEqual([]);
});
