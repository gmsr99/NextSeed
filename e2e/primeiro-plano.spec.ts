import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { autoDismissOverlays } from "./helpers";
import { MAX_SCREENS_TO_FIRST_PLAN, REQUIRED_FIELDS_PER_CHILD } from "../src/lib/onboardingV2";

// I-58 · Caminho completo com uma conta NOVA e FICTÍCIA (nova.*@exemplo.invalid),
// criada e apagada pelo próprio teste. Conta os ecrãs e os campos obrigatórios
// até ao 1.º plano e falha acima dos máximos da spec. Gera um plano a sério.
test.skip(!process.env.E2E_EMAIL || !!process.env.CI, "só no Mac da equipa (Keychain)");
test.setTimeout(300_000);

test("conta nova: do primeiro ecrã ao 1.º plano em ≤ 4 ecrãs e 2 campos por criança", async ({ page }) => {
  const { email, password } = JSON.parse(execFileSync("node", ["scripts/e2e-conta-nova.mjs", "criar"], { encoding: "utf8" }));
  const t0 = Date.now();
  try {
    await page.setViewportSize({ width: 375, height: 812 });
    await autoDismissOverlays(page);
    await page.goto("/login");
    await page.locator("#login-email").fill(email);
    await page.locator("#login-password").fill(password);
    await page.getByRole("button", { name: "Entrar", exact: true }).click();
    await expect(page.getByTestId("arranque-v2")).toBeVisible({ timeout: 30_000 });

    let screens = 0;
    let required = 0;
    // Ecrã 1: crianças (2 campos obrigatórios por criança), com acentos e emoji
    screens++;
    await expect(page.getByRole("button", { name: "Continuar" })).toBeDisabled();
    await page.getByLabel("Nome ou alcunha").fill("Tó 🦖"); required++;
    await page.getByLabel(/^Ano de/).click(); await page.getByRole("option", { name: "2º ano" }).click(); required++;
    await page.getByRole("button", { name: "Outra criança" }).click();
    await page.getByLabel("Nome ou alcunha").nth(1).fill("Inês");
    await page.getByLabel(/^Ano de/).nth(1).click(); await page.getByRole("option", { name: "Pré-escolar 4 anos" }).click();
    await page.getByRole("button", { name: "Continuar" }).click();
    // Ecrã 2: a semana (nada obrigatório: vem preenchido)
    await expect(page.getByRole("heading", { name: "Como é a vossa semana?" })).toBeVisible();
    screens++;
    await page.getByRole("button", { name: "Qua" }).click(); // quarta livre
    await page.getByRole("radio", { name: "Cerca de 2 horas" }).click();
    await page.getByRole("button", { name: "Continuar" }).click();
    // Ecrã 3: interesses (opcional)
    await expect(page.getByRole("heading", { name: /Do que gostam agora/ })).toBeVisible();
    screens++;
    await page.getByRole("button", { name: "Dinossauros" }).first().click();
    await page.getByRole("button", { name: "Ver o primeiro plano" }).click();
    // Ecrã 4: o plano, gerado sem mais toques
    await expect(page).toHaveURL(/\/weekly-planner/);
    screens++;
    await expect(page.getByTestId("convites-plano")).toBeVisible({ timeout: 180_000 });
    await expect(page.getByText(/Plano gerado|Plano guardado|Plano por guardar/).first()).toBeVisible();

    const minutos = (Date.now() - t0) / 60_000;
    console.log(`ecrãs=${screens} obrigatórios=${required} minutos=${minutos.toFixed(1)}`);
    expect(screens).toBeLessThanOrEqual(MAX_SCREENS_TO_FIRST_PLAN);
    expect(required).toBeLessThanOrEqual(REQUIRED_FIELDS_PER_CHILD);
    expect(minutos).toBeLessThan(10);
  } finally {
    execFileSync("node", ["scripts/e2e-conta-nova.mjs", "apagar", email], { encoding: "utf8" });
  }
});
