import { test, expect, type Page } from "@playwright/test";
import { autoDismissOverlays, skipTours, closeTourIfShown, open } from "../helpers";

// I-55 · Navegação nova com o papel de equipa verdadeiro (Supabase local do CI).
test.skip(process.env.E2E_LOCAL !== "1", "só no CI, com o Supabase local");

async function equipa(page: Page) {
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(process.env.E2E_EMAIL!);
  await page.locator("#login-password").fill(process.env.E2E_PASSWORD!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
}

for (const vp of [{ nome: "telemóvel", w: 375, h: 812 }, { nome: "computador", w: 1280, h: 800 }]) {
  test(`${vp.nome}: as cinco tarefas pela navegação nova`, async ({ page }) => {
    await page.setViewportSize({ width: vp.w, height: vp.h });
    await equipa(page);
    await open(page, "/", { tour: true });
    const nav = page.getByRole("navigation", { name: "Navegação principal" }).filter({ visible: true });
    await expect(nav.getByRole("link")).toHaveCount(vp.w < 768 ? 5 : 6); // + Para ti no computador
    // 2. Hoje: a app abre aqui
    await expect(nav.getByRole("link", { name: "Hoje" })).toHaveAttribute("aria-current", "page");
    // 1. Preparar a semana: 1 toque até ao Planeador, com as Ideias para a semana
    await nav.getByRole("link", { name: "Semana" }).click();
    await expect(page).toHaveURL(/\/weekly-planner$/);
    await expect(page.getByTestId("ideias-semana")).toBeVisible();
    await page.getByTestId("ideias-semana").getByRole("link", { name: "Missões do Mundo" }).click();
    // T-28: a página tem visita guiada, que às vezes abre por cima no telemóvel
    await expect(page).toHaveURL(/\/world-missions/);
    await closeTourIfShown(page);
    await expect(page.getByTestId("separadores").getByRole("link", { name: "Missões do Mundo" })).toHaveAttribute("aria-current", "page", { timeout: 15_000 });
    await expect(nav.getByRole("link", { name: "Semana" })).toHaveAttribute("aria-current", "page");
    // 3. Registar: 1 toque até ao Diário
    await nav.getByRole("link", { name: "Registo" }).click();
    await expect(page).toHaveURL(/\/activities$/);
    // 4. Portefólio e relatório: separadores do Registo
    await page.getByTestId("separadores").getByRole("link", { name: "Relatórios" }).click();
    await expect(page).toHaveURL(/\/reports$/);
    await page.getByTestId("separadores").getByRole("link", { name: "Portefólio" }).click();
    await expect(page).toHaveURL(/\/portfolio$/);
    // 5. Comunidade: a equipa abre no Fórum, com a Agenda ao lado
    await nav.getByRole("link", { name: "Comunidade" }).click();
    await expect(page).toHaveURL(/\/forum$/);
    await page.getByTestId("separadores").getByRole("link", { name: "Agenda" }).click();
    await expect(page).toHaveURL(/\/calendar$/);
    // Ano
    await nav.getByRole("link", { name: "Ano" }).click();
    await expect(page).toHaveURL(/\/roteiro-anual/);
    // nada sai do ecrã para o lado
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

test("menu do perfil: configuração e Equipa; endereços antigos e cortados", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await equipa(page);
  await open(page, "/");
  await page.getByRole("button", { name: "Menu da conta" }).filter({ visible: true }).click();
  for (const n of ["Crianças", "Metodologias", "Definições", "Ajuda", "Programa de arranque", "Moderação do Fórum", "Para ti"]) {
    await expect(page.getByRole("menuitem", { name: n })).toBeVisible();
  }
  await page.keyboard.press("Escape");
  await page.goto("/digital-literacy");
  await expect(page).toHaveURL(/\/projects$/);
  await page.goto("/learning-areas");
  await expect(page).toHaveURL(/\/roteiro-anual/);
  await page.goto("/semana");
  await expect(page).toHaveURL(/\/weekly-planner$/);
});

test("teclado: todas as entradas recebem foco visível e abrem com Enter", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await equipa(page);
  await open(page, "/", { tour: true });
  const semana = page.getByRole("navigation", { name: "Navegação principal" }).filter({ visible: true }).getByRole("link", { name: "Semana" });
  // só com o teclado (Tab), como quem não usa rato
  await page.locator("body").click({ position: { x: 5, y: 400 } });
  for (let i = 0; i < 25 && !(await semana.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press("Tab");
  await expect(semana).toBeFocused();
  const ring = await semana.evaluate((el) => getComputedStyle(el).boxShadow);
  expect(ring).not.toBe("none");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/weekly-planner$/);
});

test("Definições: a equipa pode voltar à navegação antiga e regressar", async ({ page }) => {
  await equipa(page);
  await open(page, "/settings");
  const sw = page.getByRole("switch", { name: "Navegação nova" });
  await expect(sw).toHaveAttribute("aria-checked", "true");
  await sw.click();
  await expect(page.getByText("Registar & Provar")).toBeVisible();
  await page.getByRole("switch", { name: "Navegação nova" }).click();
  await expect(page.getByText("Registar & Provar")).toHaveCount(0);
});
