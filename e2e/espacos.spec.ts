import { test, expect, type Page } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

test.skip(!hasCredentials, "sem credenciais da conta de demonstração");
test.describe.configure({ mode: "serial" });

const menuFin = (page: Page) => page.getByRole("link", { name: "Financinhas", exact: true });

async function setFamily(page: Page, on: boolean) {
  await open(page, "/settings");
  const sw = page.getByRole("switch", { name: /Financinhas para a família/ });
  if ((await sw.getAttribute("aria-checked")) === String(on)) return;
  await sw.click();
  if (!on) await page.getByRole("button", { name: "Sim, desligar" }).click();
  await expect(sw).toHaveAttribute("aria-checked", String(on));
}
async function setSpace(page: Page, id: "nexseed" | "financinhas", on: boolean) {
  await open(page, "/settings");
  const box = page.locator(`#space-${id}`);
  if ((await box.getAttribute("aria-checked")) === String(on)) return;
  await box.click();
  await expect(box).toHaveAttribute("aria-checked", String(on));
}

// I-45 fase 1, perfis A e B, com a família de demonstração (fictícia)
test("A) família sem Financinhas: nem menu, nem manual, nem página", async ({ page }) => {
  await login(page);
  await setFamily(page, false);
  await open(page, "/");
  await expect(menuFin(page)).toHaveCount(0);
  await open(page, "/ajuda");
  await expect(page.getByRole("button", { name: "Financinhas", exact: true })).toHaveCount(0);
  await open(page, "/financinhas");
  await expect(page.getByText("está desligada para a família")).toBeVisible();
});

test("ligar para a família; B) adulto só NexSeed deixa de a ver; repor", async ({ page }) => {
  await login(page);
  await setFamily(page, true);
  await setSpace(page, "financinhas", true);
  await open(page, "/");
  await expect(menuFin(page)).toBeVisible();
  await setSpace(page, "financinhas", false);
  await open(page, "/");
  await expect(menuFin(page)).toHaveCount(0);
  // repor: família desligada, adulto só NexSeed
  await setFamily(page, false);
});
