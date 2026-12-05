import { test, expect, type Page } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

test.skip(!hasCredentials, "sem credenciais da conta de demonstração");
test.describe.configure({ mode: "serial" });

const menuFin = (page: Page) => page.getByRole("link", { name: "Financinhas", exact: true });

async function logout(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Sair da conta/ }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/login/, { timeout: 15_000 });
}
async function setFamily(page: Page, on: boolean) {
  await open(page, "/settings");
  const sw = page.getByRole("switch", { name: /Financinhas para a família/ });
  if ((await sw.getAttribute("aria-checked")) === String(on)) return;
  await sw.click();
  if (!on) await page.getByRole("button", { name: "Sim, desligar" }).click();
  await expect(sw).toHaveAttribute("aria-checked", String(on));
}
async function setSpace(page: Page, id: "nexseed" | "financinhas", on: boolean) {
  await open(page, "/settings");
  const box = page.locator(`#space-${id}`);
  if ((await box.getAttribute("aria-checked")) === String(on)) return;
  await box.click();
  // juntar a NexSeed leva ao arranque do que falta (I-45 fase 3); senão, a caixa muda
  await expect.poll(async () =>
    page.url().includes("/onboarding") || (await box.getAttribute("aria-checked").catch(() => null)) === String(on),
    { timeout: 15_000 }).toBe(true);
}

// I-45 fase 1, perfis A e B, com a família de demonstração (fictícia)
test("A) família sem Financinhas: nem menu, nem manual, nem página", async ({ page }) => {
  await login(page);
  // estado conhecido, mesmo que uma execução anterior tenha parado a meio
  await setSpace(page, "nexseed", true);
  await setFamily(page, false);
  await open(page, "/");
  await expect(menuFin(page)).toHaveCount(0);
  await open(page, "/ajuda");
  await expect(page.getByRole("button", { name: "Financinhas", exact: true })).toHaveCount(0);
  // a guarda leva de volta à NexSeed, com uma mensagem
  await page.goto("/financinhas");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByText("A Financinhas não está ligada").first()).toBeVisible();
});

test("ligar para a família; B) adulto só NexSeed deixa de a ver; repor", async ({ page }) => {
  await login(page);
  await setFamily(page, true);
  await setSpace(page, "financinhas", true);
  await open(page, "/");
  await expect(menuFin(page)).toBeVisible();
  await setSpace(page, "financinhas", false);
  await open(page, "/");
  await expect(menuFin(page)).toHaveCount(0);
  // repor: família desligada, adulto só NexSeed
  await setFamily(page, false);
});

test("C) só Financinhas: entra no espaço dela e as rotas da NexSeed redirecionam", async ({ page }) => {
  await login(page);
  await setFamily(page, true);
  await setSpace(page, "financinhas", true);
  await setSpace(page, "nexseed", false);
  // nova sessão: entra direto na Financinhas
  await logout(page);
  await login(page);
  await expect(page).toHaveURL(/\/financinhas$/);
  await expect(page.getByRole("link", { name: "Planeador Semanal" })).toHaveCount(0);
  await expect(page.getByLabel("Financinhas").first()).toBeVisible();
  await page.screenshot({ path: "test-results/espaco-financinhas-desktop.png", fullPage: true });
  // rota da NexSeed → volta ao espaço Financinhas, com mensagem
  await page.goto("/weekly-planner");
  await expect(page).toHaveURL(/\/financinhas$/);
  await expect(page.getByText("Essa página é da NexSeed").first()).toBeVisible();
  // páginas comuns continuam no espaço Financinhas
  await open(page, "/children");
  await expect(page.getByRole("link", { name: "Planeador Semanal" })).toHaveCount(0);
  // manual só com a Financinhas e o que é comum; Definições sem os cartões da NexSeed (fase 5)
  await open(page, "/ajuda");
  await expect(page.getByRole("button", { name: "Como escolher o que vejo na app" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Financinhas", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Como começar" })).toHaveCount(0);
  await open(page, "/settings");
  await expect(page.locator("#space-financinhas")).toBeVisible();
  await expect(page.getByText("Lembrete de domingo")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "/financinhas");
  await page.screenshot({ path: "test-results/espaco-financinhas-telemovel.png" });
});

test("D) as duas: seletor, último espaço lembrado; repor", async ({ page }) => {
  await login(page);
  await setFamily(page, true);
  await setSpace(page, "financinhas", true);
  await setSpace(page, "nexseed", true);
  await open(page, "/");
  const sel = page.getByRole("group", { name: "Espaço da app" });
  await expect(sel).toBeVisible();
  await sel.getByRole("button", { name: "Financinhas" }).click();
  await expect(page).toHaveURL(/\/financinhas$/);
  await expect(page.getByRole("group", { name: "Espaço da app" }).getByRole("button", { name: "Financinhas" })).toHaveAttribute("aria-pressed", "true");
  // quem usa as duas também vê a Financinhas no espaço dela (marca própria, menu dela)
  await expect(page.getByText("Financinhas · da NexSeed")).toBeVisible();
  await expect(page.getByRole("link", { name: "Planeador Semanal" })).toHaveCount(0);
  // as páginas comuns ficam no último espaço usado
  await page.getByRole("navigation", { name: "Financinhas" }).getByRole("link", { name: "Crianças" }).click();
  await expect(page.getByText("Financinhas · da NexSeed")).toBeVisible();
  await page.waitForTimeout(1000);
  await logout(page);
  await login(page);
  await expect(page).toHaveURL(/\/financinhas$/);
  // repor a conta de demonstração: só NexSeed, família sem Financinhas
  await page.getByRole("group", { name: "Espaço da app" }).getByRole("button", { name: "NexSeed" }).click();
  await setSpace(page, "financinhas", false);
  await setFamily(page, false);
});
