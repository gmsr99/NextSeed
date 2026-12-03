import { expect, type Page } from "@playwright/test";

export const hasCredentials = !!process.env.E2E_EMAIL && !!process.env.E2E_PASSWORD;

/** Fecha as visitas guiadas e o aviso de cookies sempre que aparecerem. */
export async function autoDismissOverlays(page: Page) {
  await page.addLocatorHandler(page.getByRole("dialog", { name: /^Visita/ }), async (d) => {
    await d.getByRole("button", { name: "Sair" }).click();
  });
  await page.addLocatorHandler(page.getByRole("button", { name: "Aceitar", exact: true }), async (b) => {
    await b.click();
  });
}

/** Entra com a conta de demonstração (família fictícia). */
export async function login(page: Page) {
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(process.env.E2E_EMAIL!);
  await page.locator("#login-password").fill(process.env.E2E_PASSWORD!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
}

/** Abre uma página da app depois de entrar. Se a página tiver visita guiada,
 *  espera que apareça e fecha-a antes de mexer em listas e janelas. */
export async function open(page: Page, path: string, opts: { tour?: boolean } = {}) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  if (opts.tour) {
    const tour = page.getByRole("dialog", { name: /^Visita/ });
    if (await tour.waitFor({ timeout: 8_000 }).then(() => true, () => false)) {
      await tour.getByRole("button", { name: "Sair" }).click();
      await expect(tour).toBeHidden();
    }
  }
}
