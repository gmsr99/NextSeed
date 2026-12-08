import { test, expect } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

// T-24 e T-25 (conta de demonstração, crianças fictícias). O manual de teste é
// posto e tirado pelo próprio teste.
const MANUAL = "Manual sem páginas (e2e)";

test("manual sem páginas: o 1.º tema escolhido continua escolhido ao reabrir (T-24)", async ({ page }) => {
  await login(page);
  await open(page, "/roteiro-anual/calendario", { tour: true });
  const sel = page.getByRole("combobox", { name: "Criança" });
  await sel.click();
  const first = page.getByRole("option").filter({ hasNotText: "A família" }).first();
  await first.click();

  // restos de uma volta anterior que falhou a meio
  const remove = page.getByRole("button", { name: `Retirar ${MANUAL}` });
  for (let left = await remove.count(); left > 0; left--) {
    await remove.first().click();
    await expect(remove).toHaveCount(left - 1);
  }

  await page.getByRole("button", { name: /Adicionar (manual|outro)/ }).click();
  const dialog = page.getByRole("dialog", { name: "Adicionar manual, curso ou PDF" });
  await dialog.locator("#manual-title").fill(MANUAL);
  await dialog.locator("textarea").fill("Sílabas\nDitongos\nLeitura em voz alta");
  await dialog.locator("#manual-progress").click();
  await page.getByRole("option", { name: "Já começámos" }).click();
  await dialog.locator("#manual-topic").click();
  await page.getByRole("option", { name: "Sílabas" }).click();
  await dialog.getByRole("button", { name: "Guardar" }).click();
  await expect(dialog).toBeHidden();

  const row = page.getByRole("listitem").filter({ hasText: MANUAL });
  try {
    await expect(row).toContainText('vão em "Sílabas"');
    await page.getByRole("button", { name: `Editar ${MANUAL}` }).click();
    const edit = page.getByRole("dialog", { name: "Editar manual, curso ou PDF" });
    await expect(edit.locator("#manual-progress")).toHaveText("Já começámos");
    await expect(edit.locator("#manual-topic")).toHaveText("Sílabas");
    // um tema do meio, guardar e reabrir
    await edit.locator("#manual-topic").click();
    await page.getByRole("option", { name: "Ditongos" }).click();
    await edit.getByRole("button", { name: "Guardar" }).click();
    await expect(edit).toBeHidden();
    await expect(row).toContainText('vão em "Ditongos"');
    await page.getByRole("button", { name: `Editar ${MANUAL}` }).click();
    await expect(edit.locator("#manual-topic")).toHaveText("Ditongos");
    await edit.getByRole("button", { name: "Cancelar" }).click();
  } finally {
    await remove.first().click();
    await expect(remove).toHaveCount(0);
  }
});

test("Missões do Mundo: plural certo ao filtrar (T-25)", async ({ page }) => {
  await login(page);
  await open(page, "/world-missions");
  await page.getByRole("button", { name: /Individual/ }).click();
  const heading = page.getByRole("heading", { level: 2 }).filter({ hasText: /encontrada/ });
  await expect(heading).toHaveText(/^(1 missão encontrada|\d+ missões encontradas)$/);
  await expect(page.getByText(/missãoões/)).toHaveCount(0);
});
