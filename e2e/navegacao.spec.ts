import { test, expect } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

// I-55 · Com a flag nav_v2 desligada (família), nada muda. A navegação nova
// testa-se com o papel de equipa verdadeiro no CI (e2e/local/navegacao.spec.ts).
test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

test("família: o menu de sempre, sem barra inferior; endereços antigos e atalhos abrem", async ({ page }) => {
  await login(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  await open(page, "/");
  await expect(page.getByText("Registar & Provar")).toBeVisible();
  await expect(page.getByRole("link", { name: "Planeador Semanal" })).toBeVisible();
  await expect(page.getByTestId("separadores")).toHaveCount(0);
  await page.setViewportSize({ width: 375, height: 812 });
  await expect(page.getByRole("navigation", { name: "Navegação principal" })).toHaveCount(0);
  for (const [alias, dest] of [["/semana", /\/weekly-planner$/], ["/registo", /\/activities$/], ["/ano", /\/roteiro-anual/], ["/comunidade", /\/calendar$/]] as const) {
    await page.goto(alias);
    await expect(page).toHaveURL(dest, { timeout: 15_000 });
  }
  // a página cortada só sai do caminho com a navegação nova
  await page.goto("/digital-literacy");
  await expect(page).toHaveURL(/\/digital-literacy$/);
});
