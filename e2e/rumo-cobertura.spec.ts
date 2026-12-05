import { test, expect, type Page } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

// P-46 fase 4: cobertura na vista Áreas e "A família" ao passar para as Áreas.
// Conta de demonstração (crianças fictícias C1 e C2). Nada é gravado.
test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

const block = (page: Page) => page.getByRole("region", { name: /Cobertura das Aprendizagens Essenciais/ });
const views = (page: Page) => page.getByRole("navigation", { name: "Vistas do Rumo do ano" });

/** Conta os pedidos à análise com IA: abrir a página nunca a chama. */
function countAnalyze(page: Page) {
  const calls: string[] = [];
  page.on("request", (r) => { if (r.url().includes("analyze-curriculum-coverage")) calls.push(r.url()); });
  return calls;
}

test("Áreas: bloco fechado; Ver cobertura mostra só o que foi tocado; sem chamar a análise", async ({ page }) => {
  const calls = countAnalyze(page);
  await login(page);
  await open(page, "/roteiro-anual/areas");
  const b = block(page);
  await expect(b).toBeVisible();
  const btn = b.getByRole("button", { name: "Ver cobertura" });
  await expect(btn).toHaveAttribute("aria-expanded", "false");
  await expect(b.getByRole("tab")).toHaveCount(0); // fechado: o relatório não carregou
  // teclado
  await page.mouse.move(0, 0);
  await btn.focus();
  await page.keyboard.press("Enter");
  await expect(b.getByRole("button", { name: "Esconder" })).toHaveAttribute("aria-expanded", "true");
  await expect(b.getByRole("tab").first()).toBeVisible();
  // só o que já foi tocado: nunca "A aprender" nem "x de y"
  await expect(b.getByText("A aprender")).toHaveCount(0);
  await expect(b.getByText(/iniciados/)).toHaveCount(0);
  await page.waitForLoadState("networkidle");
  expect(calls).toEqual([]);
});

test("criança fora do âmbito (5.º ano): vê o aviso e não o bloco", async ({ page }) => {
  // Só no browser: a resposta da lista de crianças diz "5º ano" para todas.
  await page.route("**/rest/v1/children*", async (route) => {
    const res = await route.fetch();
    const body = await res.json();
    const patch = (c: Record<string, unknown>) => ({ ...c, school_year: "5º ano" });
    await route.fulfill({ response: res, json: Array.isArray(body) ? body.map(patch) : patch(body) });
  });
  await login(page);
  await open(page, "/roteiro-anual/areas");
  await expect(page.getByRole("note").filter({ hasText: "ainda não temos o currículo carregado" })).toBeVisible();
  await expect(block(page)).toHaveCount(0);
});

test("A família no Calendário → Áreas abre a última criança → Calendário repõe A família", async ({ page }) => {
  // "A família" precisa de duas crianças com rumo; a C2 é do pré-escolar (sem
  // rumo). Só no browser, as crianças do pré-escolar passam a "1º ano".
  await page.route("**/rest/v1/children*", async (route) => {
    const res = await route.fetch();
    const body = await res.json();
    const patch = (c: Record<string, unknown>) => (String(c.school_year ?? "").startsWith("Pré") ? { ...c, school_year: "1º ano" } : c);
    await route.fulfill({ response: res, json: Array.isArray(body) ? body.map(patch) : patch(body) });
  });
  await login(page);
  await open(page, "/roteiro-anual/calendario");
  const sel = page.getByRole("combobox", { name: "Criança" });
  const byDefault = (await sel.innerText()).trim(); // a que as Áreas mostrariam sem memória
  await sel.click();
  const names = (await page.getByRole("option").allInnerTexts()).map((t) => t.trim());
  test.skip(!names.includes("A família"), "a conta de demonstração precisa de duas crianças com rumo");
  // outra que não a de omissão, para se ver que foi mesmo lembrada
  const chosen = names.find((n) => n !== "A família" && n !== byDefault)!;
  await page.getByRole("option", { name: chosen, exact: true }).click();
  await expect(sel).toHaveText(chosen);
  await sel.click();
  await page.getByRole("option", { name: "A família" }).click();
  await expect(sel).toContainText("A família");
  await views(page).getByRole("link", { name: "Áreas" }).click();
  await expect(page).toHaveURL(/\/roteiro-anual\/areas/);
  await expect(page.getByRole("combobox", { name: "Criança" })).toHaveText(chosen);
  await views(page).getByRole("link", { name: "Calendário" }).click();
  await expect(page.getByRole("combobox", { name: "Criança" })).toContainText("A família");
});

test("375 px: o bloco cabe, sem deslizar para o lado", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await login(page);
  await open(page, "/roteiro-anual/areas");
  await block(page).getByRole("button", { name: "Ver cobertura" }).click();
  await expect(block(page).getByRole("tab").first()).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await page.screenshot({ path: "test-results/rumo-cobertura-375.png", fullPage: true });
});
