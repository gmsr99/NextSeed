import { expect, type Page } from "@playwright/test";

export const hasCredentials = !!process.env.E2E_EMAIL && !!process.env.E2E_PASSWORD;

/** Fecha a visita de boas-vindas e o aviso de cookies, se aparecerem. */
export async function dismissOverlays(page: Page) {
  const tour = page.getByRole("dialog", { name: /^Visita/ });
  if (await tour.isVisible().catch(() => false)) await tour.getByRole("button", { name: "Sair" }).click();
  const accept = page.getByRole("button", { name: "Aceitar", exact: true });
  if (await accept.isVisible().catch(() => false)) await accept.click();
}

/** Entra com a conta de demonstração (família fictícia). */
export async function login(page: Page) {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await dismissOverlays(page);
  await page.locator("#login-email").fill(process.env.E2E_EMAIL!);
  await page.locator("#login-password").fill(process.env.E2E_PASSWORD!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
  await dismissOverlays(page);
}

/** Abre uma página da app e fecha as visitas guiadas que aparecerem. */
export async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  await dismissOverlays(page);
}
