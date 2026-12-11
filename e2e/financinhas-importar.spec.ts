import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { hasCredentials, login, open, setFamily, setSpace } from "./helpers";

// I-39, I-41, I-42, I-43, I-44 · importar o histórico da Financinhas, no browser,
// com um ficheiro fictício. Só a pré-visualização: nada é gravado. A conta de
// demonstração volta ao estado em que os outros testes a deixam (só NexSeed,
// Financinhas da família desligada).
test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

const ficheiro = readFileSync("src/lib/__tests__/fixtures/financinhas/formato-script.json", "utf8");

test("importar: falha com exemplo para descarregar; o formato do script mostra aulas, níveis por aceitar e sinais", async ({ page }) => {
  await login(page);
  await setFamily(page, true);
  await setSpace(page, "financinhas", true);
  try {
    await open(page, "/financinhas");
    await page.getByRole("button", { name: /Importar histórico/ }).click();
    const dialog = page.getByRole("dialog", { name: "Importar histórico de aulas" });

    // I-44: ficheiro que não serve → "Descarregar exemplo"
    await dialog.getByLabel("Conteúdo do ficheiro").fill(JSON.stringify({ familia: "x" }));
    await dialog.getByRole("button", { name: "Ler" }).click();
    await expect(dialog.getByRole("alert")).toContainText("Não encontrei aulas nem níveis");
    const download = page.waitForEvent("download");
    await dialog.getByRole("button", { name: "Descarregar exemplo" }).click();
    expect((await download).suggestedFilename()).toBe("exemplo-historico-financinhas.json");

    // I-39: o formato do script (crianças numa lista)
    await dialog.getByLabel("Conteúdo do ficheiro").fill(ficheiro);
    await dialog.getByRole("button", { name: "Ler" }).click();
    await expect(dialog.getByText(/Encontrei 4 aulas, 4 níveis e 2 sinais/)).toBeVisible();
    await dialog.getByRole("combobox", { name: "Criança para c1" }).click();
    await page.getByRole("option").nth(1).click();

    // I-42: níveis como propostas; nada aceite à partida
    await expect(dialog.getByText("Níveis propostos")).toBeVisible();
    const niveis = dialog.getByRole("checkbox");
    await expect(niveis).toHaveCount(4);
    for (const c of await niveis.all()) await expect(c).not.toBeChecked();
    await dialog.getByRole("button", { name: "Aceitar todos" }).click();
    for (const c of await niveis.all()) await expect(c).toBeChecked();
    await dialog.getByRole("button", { name: "Tirar todos" }).click();
    await niveis.first().click();
    await expect(niveis.first()).toBeChecked();

    // I-41: sinais por confirmar
    await expect(dialog.getByText("Sinais para observar (ficam por confirmar)")).toBeVisible();
    await expect(dialog.getByText(/AD3 → 3 · Nomeia sozinho uma vontade que passou\./)).toBeVisible();
    await expect(dialog.getByText("A Loja do Avô Zé 🏪").first()).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Importar" })).toBeEnabled();

    // sai sem gravar
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  } finally {
    await setSpace(page, "nexseed", true);
    await setSpace(page, "financinhas", false);
    await setFamily(page, false);
  }
});
