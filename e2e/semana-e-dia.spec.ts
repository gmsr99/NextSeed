import { test, expect } from "@playwright/test";
import { hasCredentials, login } from "./helpers";

test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

// T-17: na semana da criança, cada atividade tem largura para o texto e a caixa
// de marcar fica dentro do cartão, em portátil e em telemóvel.
for (const viewport of [{ width: 900, height: 900 }, { width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  test(`T-17 · Mostrar à criança cabe em ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await login(page);
    await page.goto("/semana-da-crianca");
    await page.waitForLoadState("networkidle");
    const items = page.locator("section[aria-label] button[aria-pressed]");
    await expect(items.first()).toBeVisible();
    const n = Math.min(await items.count(), 8);
    for (let i = 0; i < n; i++) {
      const box = (await items.nth(i).boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(Math.min(220, viewport.width - 40));
      const check = (await items.nth(i).locator("span").last().boundingBox())!;
      expect(check.x + check.width).toBeLessThanOrEqual(box.x + box.width + 1);
    }
  });
}

// P-44: "Ver o dia" mostra as atividades em detalhe (objetivo, explicação, materiais)
test("P-44 · Ver o dia abre as atividades de hoje em detalhe", async ({ page }) => {
  const dow = new Date().getDay();
  test.skip(dow === 0 || dow === 6, "fim de semana: não há dia de aulas");
  await login(page);
  await page.getByRole("button", { name: /Ver o dia/ }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByText("Objetivo:").first()).toBeVisible();
  await expect(dialog.getByText("Para explicar").first()).toBeVisible();
  await expect(dialog.getByText(/antes de e e i, o g soa como j/).first()).toBeVisible();
  await expect(dialog.getByText(/Materiais:/).first()).toBeVisible();
});
