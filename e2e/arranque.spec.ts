import { test, expect, type Page } from "@playwright/test";
import { execSync } from "node:child_process";
import { autoDismissOverlays } from "./helpers";

// I-45 fase 3: os três caminhos do arranque, com a conta de demonstração do
// arranque (fictícia). Antes de correr: node scripts/e2e-repor-arranque.mjs
// (ver e2e/README.md). Corre em série: cada passo continua o anterior.
const EMAIL = process.env.E2E_ARRANQUE_EMAIL;
const PASSWORD = process.env.E2E_ARRANQUE_PASSWORD;
test.skip(!EMAIL || !PASSWORD, "sem a conta de demonstração do arranque");
test.describe.configure({ mode: "serial" });

/** Repõe a conta (arranque por fazer, sem escolha): só corre neste computador, com a Keychain. */
const repor = () => execSync("node scripts/e2e-repor-arranque.mjs", { stdio: "ignore" });

async function entrar(page: Page) {
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(EMAIL!);
  await page.locator("#login-password").fill(PASSWORD!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
}

for (const [nome, opcao] of [["NexSeed", /^NexSeed/], ["As duas", /^As duas/]] as const) {
  test(`${nome}: a escolha leva à introdução da NexSeed`, async ({ page }) => {
    repor();
    await entrar(page);
    await expect(page.getByRole("heading", { name: /O que querem usar/ })).toBeVisible();
    await page.getByRole("radio", { name: opcao }).click();
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(page.getByRole("heading", { name: /Bem-vindos à NexSeed/ })).toBeVisible();
  });
}

test("só Financinhas: escolhe, diz o nome e as crianças, e entra na Financinhas", async ({ page }) => {
  repor();
  await entrar(page);
  await expect(page.getByRole("heading", { name: /O que querem usar/ })).toBeVisible();
  await page.getByRole("radio", { name: /^Financinhas/ }).click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await expect(page.getByRole("heading", { name: "A vossa família" })).toBeVisible();
  await page.getByRole("button", { name: /Continuar/ }).click();
  // Crianças: nome, data e ano (o CHECK de school_year mantém-se)
  if (await page.getByRole("button", { name: /Começar a Financinhas/ }).isDisabled()) {
    await page.locator("#cname").fill("C1");
    await page.locator("#bdate").fill("2019-03-10");
    await page.getByRole("combobox").last().click();
    await page.getByRole("option", { name: "2º ano" }).click();
    await page.getByRole("button", { name: /Adicionar esta criança/ }).click();
  }
  await expect(page.getByText(/Metodologia/)).toHaveCount(0);
  await page.getByRole("button", { name: /Começar a Financinhas/ }).click();
  await expect(page).toHaveURL(/\/financinhas$/);
  await expect(page.getByRole("link", { name: "Planeador Semanal" })).toHaveCount(0);
});

test("depois junta a NexSeed: o arranque mostra só o que falta", async ({ page }) => {
  await entrar(page);
  await page.goto("/settings");
  await page.locator("#space-nexseed").click();
  await expect(page).toHaveURL(/\/onboarding\?completar=nexseed/);
  await expect(page.getByRole("heading", { name: /Bem-vindos à NexSeed/ })).toBeVisible();
  await page.getByRole("button", { name: /Começar/ }).click();
  await expect(page.getByRole("heading", { name: /Metodologia/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "A vossa família" })).toHaveCount(0);
});
