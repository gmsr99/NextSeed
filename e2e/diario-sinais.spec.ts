import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { hasCredentials, login, open, setFamily, setSpace } from "./helpers";

// I-23 · Um registo do Diário que descreve um sinal "o que observar" por
// confirmar faz a app PROPOR confirmá-lo. Nada é confirmado sozinho.
// Só a família fictícia da conta de demonstração (scripts/e2e-sinal.mjs);
// no fim, apaga o sinal, o nível e o registo de teste e repõe os espaços.
test.skip(!hasCredentials || !!process.env.CI, "precisa da conta de demonstração e da Keychain");

const sinal = (modo: "criar" | "ver" | "apagar") =>
  execFileSync("node", ["scripts/e2e-sinal.mjs", modo], { encoding: "utf8" }).trim();

test("Diário: propõe o sinal; 'Não é isto' deixa-o por confirmar; 'Vi isto' confirma", async ({ page }) => {
  sinal("criar");
  await login(page);
  await setFamily(page, true);
  await setSpace(page, "financinhas", true);
  try {
    const registar = async (titulo: string, texto: string) => {
      await open(page, "/activities");
      await page.getByText("Todas", { exact: true }).click();
      await page.getByPlaceholder("Ex: Diário sobre dinossauros...").fill(titulo);
      await page.getByPlaceholder("Descreve brevemente o que foi feito…").fill(texto);
      await page.getByRole("button", { name: /Guardar no Portf/ }).click();
    };

    // 1. Registo sem nada a ver com o sinal: não propõe nada
    await registar("Contas de somar [e2e I-23]", "Fizemos contas com dinheiro de brincar.");
    await expect(page.getByRole("button", { name: /Guardado/ })).toBeVisible();
    await expect(page.getByRole("dialog", { name: "Isto parece um sinal da Financinhas" })).toHaveCount(0);

    // 2. Registo que descreve o sinal: propõe; recusar não mexe no sinal
    await registar("Ida à loja [e2e I-23]", "Na loja disse sozinho que a vontade do carrinho já tinha passado.");
    let dialog = page.getByRole("dialog", { name: "Isto parece um sinal da Financinhas" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByTestId("proposta-sinal")).toHaveCount(1);
    await expect(dialog.getByText(/AD3/)).toBeVisible();
    await expect(dialog.getByText(/Porque escreveste: .*"vontade"/)).toBeVisible();
    await dialog.getByRole("button", { name: "Não é isto" }).click();
    await expect(dialog.getByText("Fica por confirmar, como estava.")).toBeVisible();
    await dialog.getByRole("button", { name: "Feito" }).click();
    await expect(dialog).toBeHidden();
    expect(JSON.parse(sinal("ver"))).toEqual([{ status: "pendente", niveis: 0 }]);

    // 3. Outra vez: "Vi isto" confirma e regista o nível
    await registar("Outra ida à loja [e2e I-23]", "A vontade passou e disse-o sozinho.");
    dialog = page.getByRole("dialog", { name: "Isto parece um sinal da Financinhas" });
    await dialog.getByRole("button", { name: "Vi isto" }).click();
    await expect(dialog.getByText("Confirmado")).toBeVisible();
    await dialog.getByRole("button", { name: "Feito" }).click();
    expect(JSON.parse(sinal("ver"))).toEqual([{ status: "confirmado", niveis: 1 }]);

    // 4. Confirmado, já não volta a ser proposto
    await registar("Terceira ida [e2e I-23]", "A vontade passou outra vez, sozinho.");
    await expect(page.getByRole("button", { name: /Guardado/ })).toBeVisible();
    await expect(page.getByRole("dialog", { name: "Isto parece um sinal da Financinhas" })).toHaveCount(0);
  } finally {
    sinal("apagar");
    await setSpace(page, "nexseed", true);
    await setSpace(page, "financinhas", false);
    await setFamily(page, false);
  }
});
