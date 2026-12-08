import { test, expect } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

// P-48: "Como seguem este livro?" em duas opções claras (conta de demonstração,
// crianças fictícias). O manual de teste é posto e tirado pelo próprio teste.
const MANUAL = "Livro ao nosso ritmo (e2e)";
const SHOTS = process.env.E2E_SHOTS;

test("as duas formas de seguir um livro: quem marca o ritmo; guardar e reabrir (P-48)", async ({ page }) => {
  await login(page);
  await open(page, "/roteiro-anual/calendario", { tour: true });
  await page.getByRole("combobox", { name: "Criança" }).click();
  await page.getByRole("option").filter({ hasNotText: "A família" }).first().click();
  const remove = page.getByRole("button", { name: `Retirar ${MANUAL}` });
  for (let left = await remove.count(); left > 0; left--) {
    await remove.first().click();
    await expect(remove).toHaveCount(left - 1);
  }

  await page.getByRole("button", { name: /Adicionar (manual|outro)/ }).click();
  const dialog = page.getByRole("dialog", { name: "Adicionar manual, curso ou PDF" });
  const group = dialog.getByRole("radiogroup", { name: "Como seguem este livro?" });
  const ours = group.getByRole("radio", { name: "A NexSeed marca o ritmo" });
  const yours = group.getByRole("radio", { name: "Vocês marcam o ritmo" });
  await expect(ours).toBeChecked();
  await expect(ours).toHaveAccessibleDescription(/reparte os temas/);
  await expect(yours).toHaveAccessibleDescription(/lição seguinte/);
  await expect(dialog.getByText("Na dúvida, escolham a primeira.")).toBeVisible();

  // por teclado: Tab chega ao grupo e a seta passa para a outra opção (como uma
  // pessoa, a tecla fica carregada um instante: o Radix marca ao receber o foco)
  await ours.focus();
  await page.keyboard.down("ArrowDown");
  await expect(yours).toBeFocused();
  await page.keyboard.up("ArrowDown");
  await expect(yours).toBeChecked();
  await expect(dialog.getByText("Índice (opcional)", { exact: true })).toBeVisible();
  if (SHOTS) await dialog.screenshot({ path: `${SHOTS}/p48-janela.png` });

  await dialog.locator("#manual-title").fill(MANUAL);
  await dialog.getByRole("button", { name: "Guardar" }).click();
  await expect(dialog).toBeHidden();
  const row = page.getByRole("listitem").filter({ hasText: MANUAL });
  try {
    await expect(row).toContainText("lição seguinte");
    await page.getByRole("button", { name: `Editar ${MANUAL}` }).click();
    const edit = page.getByRole("dialog", { name: "Editar manual, curso ou PDF" });
    await expect(edit.getByRole("radio", { name: "Vocês marcam o ritmo" })).toBeChecked();
    // no telemóvel as duas opções ficam uma por baixo da outra, sem cortes
    await page.setViewportSize({ width: 390, height: 844 });
    const a = await edit.getByRole("radio", { name: "A NexSeed marca o ritmo" }).boundingBox();
    const b = await edit.getByRole("radio", { name: "Vocês marcam o ritmo" }).boundingBox();
    expect(b!.y).toBeGreaterThan(a!.y);
    const box = await edit.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(390);
    if (SHOTS) await edit.screenshot({ path: `${SHOTS}/p48-telemovel.png` });
    await edit.getByRole("button", { name: "Cancelar" }).click();
  } finally {
    await page.setViewportSize({ width: 1280, height: 720 });
    await remove.first().click();
    await expect(remove).toHaveCount(0);
  }
});
