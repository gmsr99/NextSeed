import { test, expect, type Page } from "@playwright/test";
import { hasCredentials, login, open, setFamily, setSpace } from "./helpers";

// I-45, revisão de 5 dez: perfil C (só Financinhas) vê e edita uma criança sem
// perder os campos da NexSeed. Conta de demonstração (crianças fictícias C1 e C2);
// o manual de teste é posto e tirado pelo próprio teste.
test.skip(!hasCredentials, "sem credenciais da conta de demonstração");
test.describe.configure({ mode: "serial" });

const MANUAL = "Manual de teste (e2e)";

async function editC1(page: Page) {
  await open(page, "/children");
  const card = page.locator("div.p-5").filter({ has: page.getByRole("heading", { name: "C1", exact: true }) });
  await card.getByRole("button", { name: /Editar/ }).click();
  return page.getByRole("dialog", { name: "Editar Perfil" });
}
async function setManual(page: Page, value: string) {
  const d = await editC1(page);
  await d.getByPlaceholder("Manuais utilizados (opcional)").fill(value);
  await d.getByRole("button", { name: "Guardar" }).click();
  await expect(d).toBeHidden();
}

test("C) só Financinhas: ficha mínima; editar não apaga os campos da NexSeed", async ({ page }) => {
  await login(page);
  await setSpace(page, "nexseed", true);
  await setManual(page, MANUAL);

  await setFamily(page, true);
  await setSpace(page, "financinhas", true);
  await setSpace(page, "nexseed", false);
  await open(page, "/children");
  await expect(page.getByText("Financinhas · da NexSeed")).toBeVisible();
  await expect(page.getByTitle("Currículo GC")).toHaveCount(0);
  await expect(page.getByTitle("Relatório de cobertura")).toHaveCount(0);
  const d = await editC1(page);
  await expect(d.getByText("Ano escolar *")).toBeVisible();
  await expect(d.getByText("Manuais")).toHaveCount(0);
  await expect(d.getByText("Currículo")).toHaveCount(0);
  await d.getByRole("button", { name: "Guardar" }).click();
  await expect(d).toBeHidden();
  // o aviso de eliminar diz o que se apaga (sem eliminar)
  await page.getByRole("button", { name: "Eliminar perfil de C1" }).click();
  await expect(page.getByText(/^Da Financinhas: o perfil da Financinhas/)).toBeVisible();
  await page.getByRole("button", { name: "Cancelar" }).click();

  // de volta à NexSeed: o manual continua lá
  await setSpace(page, "nexseed", true);
  await setSpace(page, "financinhas", false);
  await setFamily(page, false);
  const d2 = await editC1(page);
  await expect(d2.getByPlaceholder("Manuais utilizados (opcional)")).toHaveValue(MANUAL);
  await d2.getByRole("button", { name: "Cancelar" }).click();
  // repor a criança fictícia como estava
  await setManual(page, "");
});

test("ajuda no espaço Financinhas: manual certo, sem visitas da NexSeed; repor", async ({ page }) => {
  await login(page);
  await setFamily(page, true);
  await setSpace(page, "financinhas", true);
  await setSpace(page, "nexseed", false);
  for (const path of ["/children", "/settings"]) {
    await open(page, path);
    await page.getByRole("button", { name: "Ajuda", exact: true }).click();
    await expect(page.getByText("Visita guiada a esta página")).toHaveCount(0);
    await expect(page.getByText("Rever a visita de boas-vindas")).toHaveCount(0);
    await page.getByText("Manual de instruções").click();
    await expect(page).toHaveURL(/\/ajuda\/familia$/);
  }
  await expect(page.getByRole("dialog", { name: /^Visita/ })).toHaveCount(0);
  // repor a conta de demonstração: só NexSeed, família sem Financinhas
  await setSpace(page, "nexseed", true);
  await setSpace(page, "financinhas", false);
  await setFamily(page, false);
});
