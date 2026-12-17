import { test, expect, type Page } from "@playwright/test";
import { autoDismissOverlays, skipTours } from "../helpers";

// I-29 (versão completa) · Missões do Mundo com passos de mestria, contra o
// Supabase LOCAL do CI (dados fictícios, com a migração 061). Família de
// teste: C1 e C2. A C1 sobe "Preparar a Mesa" até ao Sozinho com "Vi isto";
// aparece a próxima missão e uma planta no jardim; a C2 fica igual.
// "Mostrar à criança" abre o jardim da C1. Sem IA.
test.skip(process.env.E2E_LOCAL !== "1", "só no CI, com o Supabase local");
test.describe.configure({ mode: "serial" });

async function entrar(page: Page) {
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(process.env.E2E_FAMILIA_EMAIL!);
  await page.locator("#login-password").fill(process.env.E2E_FAMILIA_PASSWORD!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
}

async function escolherCrianca(page: Page, nome: string) {
  await page.getByRole("combobox", { name: "Criança" }).click();
  await page.getByRole("option", { name: nome, exact: true }).click();
}

const passos = (page: Page) => page.getByTestId("missao-m03").getByRole("list", { name: /^Passos:/ });

test("I-29: C1 sobe Preparar a Mesa até ao Sozinho; próxima missão e planta no jardim", async ({ page }) => {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await entrar(page);
  await page.goto("/world-missions", { waitUntil: "domcontentloaded" });
  await escolherCrianca(page, "C1");
  const card = page.getByTestId("missao-m03");
  await expect(card.getByRole("button", { name: /Vi isto/ })).toBeVisible({ timeout: 20_000 });
  await expect(passos(page)).toHaveAttribute("aria-label", "Passos: ainda por começar");

  // Três "Vi isto": Com ajuda → Com uma dica → Sozinho (um passo de cada vez)
  const esperado = ["Com ajuda", "Com uma dica", "Sozinho"];
  for (const label of esperado) {
    await card.getByRole("button", { name: /Vi isto/ }).click();
    const dlg = page.getByRole("dialog");
    if (label === "Com uma dica") await dlg.getByLabel("Nota (opcional)").fill("Só precisou de uma dica para os copos.");
    await dlg.getByRole("button", { name: "Vi isto", exact: true }).click();
    await expect(dlg.getByTestId("mastery-done")).toContainText(`Ficou guardado: ${label}`);
    if (label === "Sozinho") {
      await expect(dlg).toContainText("Lembras-te de quando precisavas de ajuda para isto?");
      await expect(dlg).toContainText("Próxima missão sugerida");
      await expect(dlg).toContainText("Guardar os Tesouros");
      await dlg.getByRole("button", { name: "Guardar como Marco" }).click();
      await expect(dlg).toContainText("Guardado nos Marcos da criança.");
    } else {
      await expect(dlg).not.toContainText("Para celebrar juntos");
    }
    // Sem pontos, prémios nem "faltam N"
    await expect(dlg).not.toContainText(/pontos|prémio|faltam/i);
    await dlg.getByTestId("mastery-done").getByRole("button", { name: "Fechar" }).click();
    await expect(passos(page)).toHaveAttribute("aria-label", `Passos: ${label}`);
  }
  await expect(card).toContainText("A seguir: 🧸 Guardar os Tesouros");

  // A nota aparece no histórico da missão
  await card.getByRole("button", { name: /Vi isto/ }).click();
  await expect(page.getByRole("dialog")).toContainText("Só precisou de uma dica para os copos.");
  await page.getByRole("dialog").getByRole("button", { name: "Agora não" }).click();

  // O caminho: planta em Responsabilidade, sem números
  await page.getByRole("button", { name: /O caminho de C1/ }).click();
  const jardim = page.getByTestId("jardim");
  await expect(jardim.getByRole("region", { name: "Responsabilidade" })).toContainText("Preparar a Mesa");
  await expect(jardim).not.toContainText(/\d/);

  // C2 fica igual
  await escolherCrianca(page, "C2");
  await expect(passos(page)).toHaveAttribute("aria-label", "Passos: ainda por começar");
  await expect(page.getByTestId("jardim").getByRole("region", { name: "Responsabilidade" })).toContainText("Terra pronta");

  // Mostrar à criança (C1)
  await escolherCrianca(page, "C1");
  await page.getByRole("button", { name: /Mostrar à criança/ }).click();
  await expect(page).toHaveURL(/\/missoes\/jardim\?crianca=/);
  await expect(page.getByRole("heading", { name: "O jardim de C1" })).toBeVisible();
  await expect(page.getByTestId("jardim").getByRole("region", { name: "Responsabilidade" })).toContainText("Preparar a Mesa");
  await expect(page.getByTestId("jardim")).not.toContainText(/\d/);
  await page.getByRole("tab", { name: "C2" }).click();
  await expect(page.getByRole("heading", { name: "O jardim de C2" })).toBeVisible();
  await expect(page.getByTestId("jardim")).not.toContainText("Preparar a Mesa");

  expect(erros).toEqual([]);
});

test("I-29: no telemóvel, o jardim e o Vi isto cabem sem deslizar para o lado", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await entrar(page);
  await page.goto("/world-missions", { waitUntil: "domcontentloaded" });
  await escolherCrianca(page, "C1");
  await expect(page.getByTestId("missao-m03")).toBeVisible({ timeout: 20_000 });
  const larga = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(larga).toBe(false);
  await page.getByRole("button", { name: /O caminho de C1/ }).click();
  await expect(page.getByTestId("jardim")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)).toBe(false);
  await page.getByRole("button", { name: /Mostrar à criança/ }).click();
  await expect(page.getByRole("heading", { name: "O jardim de C1" })).toBeVisible();
  const larga2 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  expect(larga2).toBe(false);
});

// I-67 (migração 062) · "Foi engano": a seguir ao primeiro teste, a C1 está no
// Sozinho em "Preparar a Mesa". Só o último registo tem "Foi engano"; apagar
// volta o passo a "Com uma dica" e a vista atualiza sem recarregar.
test("I-67: Foi engano apaga só o último Vi isto e o passo volta ao anterior", async ({ page }) => {
  const erros: string[] = [];
  page.on("pageerror", (e) => erros.push(e.message));
  await entrar(page);
  await page.goto("/world-missions", { waitUntil: "domcontentloaded" });
  await escolherCrianca(page, "C1");
  const card = page.getByTestId("missao-m03");
  await expect(passos(page)).toHaveAttribute("aria-label", "Passos: Sozinho", { timeout: 20_000 });

  await card.getByRole("button", { name: /Vi isto/ }).click();
  const dlg = page.getByRole("dialog");
  const historico = dlg.getByTestId("o-que-ja-viram");
  await expect(historico.getByRole("listitem")).toHaveCount(3);
  // Só um "Foi engano", e é no registo do Sozinho
  await expect(historico.getByRole("button", { name: "Foi engano" })).toHaveCount(1);
  await expect(historico.getByRole("listitem").filter({ hasText: "Sozinho" }).getByRole("button", { name: "Foi engano" })).toBeVisible();

  // Cancelar não apaga nada
  await historico.getByRole("button", { name: "Foi engano" }).click();
  const confirmar = dlg.getByRole("group", { name: "Confirmar Foi engano" });
  await expect(confirmar).toContainText("Apagar este registo? O passo volta a «Com uma dica».");
  await confirmar.getByRole("button", { name: "Cancelar" }).click();
  await expect(historico.getByRole("listitem")).toHaveCount(3);

  // Apagar: o registo sai, o passo volta e tudo atualiza sem recarregar
  await historico.getByRole("button", { name: "Foi engano" }).click();
  await dlg.getByRole("group", { name: "Confirmar Foi engano" }).getByRole("button", { name: "Apagar" }).click();
  await expect(dlg.getByRole("status")).toHaveText("Registo apagado. O passo voltou a «Com uma dica».");
  await expect(historico.getByRole("listitem")).toHaveCount(2);
  await expect(historico).not.toContainText("Sozinho");
  // O registo anterior passa a ser o último (e tem a nota)
  await expect(historico.getByRole("listitem").filter({ hasText: "Com uma dica" })).toContainText("Só precisou de uma dica para os copos.");
  await expect(historico.getByRole("listitem").filter({ hasText: "Com uma dica" }).getByRole("button", { name: "Foi engano" })).toBeVisible();
  await expect(dlg).toContainText("Vi C1");
  await dlg.getByRole("button", { name: "Agora não" }).click();

  await expect(passos(page)).toHaveAttribute("aria-label", "Passos: Com uma dica");
  await expect(card).not.toContainText("A seguir:");
  await page.getByRole("button", { name: /O caminho de C1/ }).click();
  await expect(page.getByTestId("jardim").getByRole("region", { name: "Responsabilidade" })).not.toContainText("Preparar a Mesa");

  // A C2 não mudou
  await escolherCrianca(page, "C2");
  await expect(passos(page)).toHaveAttribute("aria-label", "Passos: ainda por começar");

  expect(erros).toEqual([]);
});
