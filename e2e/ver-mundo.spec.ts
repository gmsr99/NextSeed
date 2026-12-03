import { test, expect } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

// P-43 (nota do Elton): a família escolhe o dia ou os dias de Ver Mundo; não há
// "Sexta-feira" fixo. Não gera plano nem guarda nada: só o formulário.
test("P-43 · Ver Mundo em qualquer dia, um ou vários", async ({ page }) => {
  await login(page);
  await open(page, "/weekly-planner?semana=proxima", { tour: true });
  await expect(page.getByText("Sexta-feira — Ver Mundo")).toHaveCount(0);
  await expect(page.getByText("Ver Mundo esta semana")).toBeVisible();
  for (const [id, parte] of [["#vm-1", "manhã"], ["#vm-3", "dia todo"]] as const) {
    await page.locator(id).click();
    await page.getByRole("option", { name: new RegExp(parte, "i") }).click();
  }
  await expect(page.locator("#vm-1")).toContainText(/manhã/i);
  await expect(page.locator("#vm-3")).toContainText(/dia todo/i);
  await expect(page.locator("#vm-plan")).toBeVisible();
});
