import { test, expect } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

// Tooltips: um só componente (InfoTip), acessível por teclado, com descrição
// para leitores de ecrã, e que abre ao toque no telemóvel.
test("Ajuda · Rumo do ano: teclado, descrição acessível e toque", async ({ page }) => {
  await login(page);
  await open(page, "/roteiro-anual", { tour: true });
  const help = page.getByRole("button", { name: "Ajuda: Rumo do ano" });
  await expect(help).toHaveAccessibleDescription(/reparte o currículo/);
  await page.mouse.move(0, 0); // teste de teclado: o rato fora do caminho (T-21)
  await help.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog").filter({ hasText: "reparte o currículo" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog").filter({ hasText: "reparte o currículo" })).toBeHidden();
});

test.describe("no telemóvel", () => {
test.use({ hasTouch: true });
test("Ajuda · abre ao toque", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await login(page);
  await open(page, "/roteiro-anual", { tour: true });
  await page.getByRole("button", { name: "Ajuda: Rumo do ano" }).tap();
  await expect(page.getByRole("dialog").filter({ hasText: "reparte o currículo" })).toBeVisible();
});
});
