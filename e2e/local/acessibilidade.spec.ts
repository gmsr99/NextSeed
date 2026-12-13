import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { autoDismissOverlays, skipTours } from "../helpers";

// T-33 · Acessibilidade (axe) nas cinco tarefas principais e navegação por
// teclado. Corre no CI rápido (Supabase local, família fictícia).
// Falha com qualquer violação "serious" ou "critical" das WCAG 2 A/AA, exceto
// o contraste de cor, que é uma revisão do design em curso (T-35).
test.skip(process.env.E2E_LOCAL !== "1", "só no CI, com o Supabase local");
test.describe.configure({ mode: "serial" });

async function familia(page: Page) {
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(process.env.E2E_FAMILIA_EMAIL!);
  await page.locator("#login-password").fill(process.env.E2E_FAMILIA_PASSWORD!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
}

async function axe(page: Page, onde: string) {
  const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).disableRules(["color-contrast"]).analyze();
  const graves = r.violations.filter((v) => v.impact === "serious" || v.impact === "critical")
    .map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`);
  expect(graves, `${onde}: violações graves de acessibilidade`).toEqual([]);
}

test("login: sem violações graves", async ({ page }) => {
  await skipTours(page);
  await page.goto("/login");
  await axe(page, "login");
});

const TAREFAS: [string, string][] = [
  ["Início", "/"],
  ["Planear a semana", "/weekly-planner"],
  ["Registar no Diário", "/activities"],
  ["Portefólio", "/portfolio"],
  ["Rumo do ano", "/roteiro-anual"],
];

for (const [nome, path] of TAREFAS) {
  test(`${nome}: sem violações graves`, async ({ page }) => {
    await familia(page);
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    await page.keyboard.press("Escape");
    await axe(page, nome);
  });
}

test("teclado: o Tab chega à navegação, o Enter abre a página e o foco fica visível", async ({ page }, info) => {
  test.skip(!!info.project.use.isMobile, "no telemóvel a navegação está recolhida num menu");
  await familia(page);
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  // Janelas que abrem sozinhas (ex.: "Fechar a semana" à sexta) prendem o foco, como devem: fechar primeiro
  for (let i = 0; i < 3 && await page.getByRole("dialog").count(); i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(300); }
  await page.locator("body").click({ position: { x: 1, y: 1 } }).catch(() => {});
  let found = false;
  for (let i = 0; i < 40 && !found; i++) {
    await page.keyboard.press("Tab");
    found = await page.evaluate(() => {
      const a = document.activeElement as HTMLAnchorElement | null;
      return !!a && a.tagName === "A" && (a.getAttribute("href") ?? "").includes("weekly-planner");
    });
  }
  expect(found, "chegar ao Planeador só com o Tab").toBe(true);
  const outline = await page.evaluate(() => {
    const s = getComputedStyle(document.activeElement as Element);
    return s.outlineStyle !== "none" || s.boxShadow !== "none";
  });
  expect(outline, "o foco tem de se ver").toBe(true);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/weekly-planner/);
});

test("teclado: o calendário da data abre com o teclado e fecha com Escape", async ({ page }) => {
  await familia(page);
  await page.goto("/activities");
  await page.waitForLoadState("networkidle");
  for (let i = 0; i < 3 && await page.getByRole("dialog").count(); i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(300); }
  const data = page.getByRole("button", { name: /^Data:/ }).first();
  await data.focus();
  await page.keyboard.press("Enter");
  const dlg = page.getByRole("dialog");
  await expect(dlg).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dlg).toBeHidden();
});
