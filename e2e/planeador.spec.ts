import { test, expect } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

// M2 (noite 4) · Polimento do Planeador: um só botão principal, "Mais" pelo
// teclado, estados vazios explicados. Conta de demonstração (família fictícia).
test.skip(!hasCredentials, "precisa da conta de demonstração");

test("plano: um botão principal e o menu Mais abre pelo teclado", async ({ page }) => {
  await login(page);
  await open(page, "/weekly-planner");
  const acoes = page.locator('[data-tour="plano-acoes"]');
  test.skip(!(await acoes.isVisible({ timeout: 8000 }).catch(() => false)), "a semana atual não tem plano na conta de demonstração");
  // um só passo principal à vista: guardar ou enviar (o outro fica em "Mais")
  await expect(acoes.getByRole("button", { name: /Guardar plano|Guardar alterações|Enviar por email|Email enviado/ })).toHaveCount(1);
  const mais = page.getByRole("button", { name: "Mais ações do plano" });
  await mais.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("menuitem", { name: /Folha para imprimir/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("menuitem", { name: /Folha para imprimir/ })).toBeHidden();
});

test("semana sem plano: o formulário diz o que fazer", async ({ page }) => {
  await login(page);
  await open(page, "/weekly-planner");
  const ajustar = page.getByRole("button", { name: /Ajustar e gerar de novo|Voltar ao formulário/ });
  if (await ajustar.isVisible({ timeout: 5000 }).catch(() => false)) await ajustar.click();
  // semanas à frente, até uma sem plano
  for (let i = 0; i < 8; i++) {
    if (await page.getByText("Ainda não há plano para esta semana").isVisible().catch(() => false)) break;
    await page.getByRole("button", { name: "Próxima semana" }).click();
    await page.waitForTimeout(700);
  }
  await expect(page.getByText(/Ainda não há plano para esta semana/)).toBeVisible();
  await expect(page.getByRole("button", { name: /Gerar o plano da semana/ })).toBeEnabled();
});

test("sem crianças: explica e leva às Crianças", async ({ page }) => {
  await login(page);
  await page.route("**/rest/v1/children*", (route) =>
    route.request().method() === "GET" ? route.fulfill({ status: 200, contentType: "application/json", body: "[]" }) : route.continue());
  await open(page, "/weekly-planner");
  await expect(page.getByRole("heading", { name: "Ainda não há crianças" })).toBeVisible();
  await page.getByRole("link", { name: "Acrescentar uma criança" }).click();
  await expect(page).toHaveURL(/\/children/);
});
