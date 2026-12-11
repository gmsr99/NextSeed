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

/** Fecha a visita guiada se ela aparecer nos próximos segundos (páginas
 *  abertas por um link, em vez de por `open`). T-28. */
export async function closeTourIfShown(page: Page, timeout = 8_000) {
  const tour = page.getByRole("dialog", { name: /^Visita/ });
  if (await tour.waitFor({ timeout }).then(() => true, () => false)) {
    await tour.getByRole("button", { name: "Sair" }).click().catch(() => undefined);
    await expect(tour).toBeHidden();
  }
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

// I-45: espaços da conta de demonstração (Definições › O que uso na app)
export async function logout(page: Page) {
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: /Sair da conta/ }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/login/, { timeout: 15_000 });
}
export async function setFamily(page: Page, on: boolean) {
  await open(page, "/settings");
  const sw = page.getByRole("switch", { name: /Financinhas para a família/ });
  if ((await sw.getAttribute("aria-checked")) === String(on)) return;
  await sw.click();
  if (!on) await page.getByRole("button", { name: "Sim, desligar" }).click();
  await expect(sw).toHaveAttribute("aria-checked", String(on));
}
export async function setSpace(page: Page, id: "nexseed" | "financinhas", on: boolean) {
  await open(page, "/settings");
  const box = page.locator(`#space-${id}`);
  if ((await box.getAttribute("aria-checked")) === String(on)) return;
  await box.click();
  // juntar a NexSeed leva ao arranque do que falta (I-45 fase 3); senão, a caixa muda
  await expect.poll(async () =>
    page.url().includes("/onboarding") || (await box.getAttribute("aria-checked").catch(() => null)) === String(on),
    { timeout: 15_000 }).toBe(true);
}

/** Uma criança do 1.º ciclo (desde o P-49, o pré-escolar não tem manuais). */
export async function chooseChildWithManuals(page: Page) {
  const sel = page.getByRole("combobox", { name: "Criança" });
  await sel.click();
  const names = (await page.getByRole("option").allInnerTexts()).map((t) => t.trim()).filter((t) => t !== "A família");
  await page.keyboard.press("Escape");
  for (const name of names) {
    await sel.click();
    await page.getByRole("option", { name, exact: true }).click();
    const add = page.getByRole("button", { name: /Adicionar (manual|outro)/ });
    if (await add.isVisible({ timeout: 4000 }).catch(() => false)) return;
  }
  throw new Error("Nenhuma criança da conta de demonstração tem manuais (precisa de uma do 1.º ciclo).");
}
