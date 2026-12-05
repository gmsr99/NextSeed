import { test, expect, type Page } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

// P-46: Rumo do ano e Áreas de Aprendizagem num só separador (conta de demonstração, crianças fictícias)
const views = (page: Page) => page.getByRole("navigation", { name: "Vistas do Rumo do ano" });
const current = (page: Page, name: string) => expect(views(page).getByRole("link", { name })).toHaveAttribute("aria-current", "page");

test("endereço antigo das Áreas → vista Áreas, com parâmetros e âncora; sem 404", async ({ page }) => {
  await login(page);
  await page.goto("/learning-areas?discipline=XYZ#d1");
  // a origem conta-se uma vez e sai do endereço; os parâmetros e a âncora ficam
  await expect(page).toHaveURL(/\/roteiro-anual\/areas\?disciplina=XYZ#d1$/);
  await expect(page.getByRole("heading", { name: "Rumo do ano", level: 1 })).toBeVisible();
  await current(page, "Áreas");
  await page.goto("/curriculum");
  await expect(page).toHaveURL(/\/roteiro-anual\/areas/);
});

test("sub-rotas: recarregar mantém a vista; voltar regressa à anterior; a base abre a última", async ({ page }) => {
  await login(page);
  await open(page, "/roteiro-anual/areas");
  await page.reload();
  await current(page, "Áreas");
  await views(page).getByRole("link", { name: "Calendário" }).click();
  await expect(page).toHaveURL(/\/roteiro-anual\/calendario/);
  await page.goBack();
  await expect(page).toHaveURL(/\/roteiro-anual\/areas/);
  await current(page, "Áreas");
  // a última vista usada neste dispositivo
  await page.goto("/roteiro-anual");
  await expect(page).toHaveURL(/\/roteiro-anual\/areas/);
  await page.goto("/roteiro-anual/lixo");
  await expect(page).toHaveURL(/\/roteiro-anual\/calendario/);
});

test("mudar de vista mantém a criança escolhida", async ({ page }) => {
  await login(page);
  await open(page, "/roteiro-anual/calendario");
  const sel = page.getByRole("combobox", { name: "Criança" });
  const current = (await sel.innerText()).trim();
  await sel.click();
  const options = page.getByRole("option");
  const names = (await options.allInnerTexts()).map((t) => t.trim()).filter((t) => t !== "A família");
  test.skip(names.length < 2, "a conta de demonstração precisa de duas crianças");
  // outra criança que não a escolhida (escolher a mesma não muda nada)
  const second = names.find((n) => n !== current)!;
  await page.getByRole("option", { name: second, exact: true }).click();
  await expect(sel).toHaveText(second);
  await views(page).getByRole("link", { name: "Áreas" }).click();
  await expect(page).toHaveURL(/crianca=/);
  await expect(page.getByRole("combobox", { name: "Criança" })).toHaveText(second);
  await views(page).getByRole("link", { name: "Calendário" }).click();
  await expect(page.getByRole("combobox", { name: "Criança" })).toHaveText(second);
});

test("a caixa \"O ano\" do Início abre o Rumo do ano (Calendário)", async ({ page }) => {
  await login(page);
  await open(page, "/");
  await page.getByRole("button", { name: /^O ano/ }).click();
  await expect(page).toHaveURL(/\/roteiro-anual\/calendario/);
  await current(page, "Calendário");
});

test("menu: uma só entrada \"Rumo do ano\", sem Áreas de Aprendizagem", async ({ page }) => {
  await login(page);
  await open(page, "/");
  await expect(page.getByRole("link", { name: "Rumo do ano" })).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Áreas de Aprendizagem" })).toHaveCount(0);
  // fica destacada nas sub-rotas, e conta a abertura como vinda do menu
  await page.getByRole("link", { name: "Rumo do ano" }).click();
  await expect(page).toHaveURL(/\/roteiro-anual\/(calendario|areas)/);
  await expect(page.getByRole("link", { name: "Rumo do ano" })).toHaveAttribute("aria-current", "page");
});

test("ajuda: a entrada das Áreas leva à vista Áreas; a ajuda da página abre a secção Rumo do ano", async ({ page }) => {
  await login(page);
  await open(page, "/ajuda/areas-aprendizagem");
  await expect(page.getByRole("heading", { name: "Onde estão as Áreas de Aprendizagem?" })).toBeVisible();
  await page.getByRole("link", { name: "Rumo do ano › Áreas" }).click();
  await expect(page).toHaveURL(/\/roteiro-anual\/areas/);
});

test("telemóvel (375 px): as duas vistas e a faixa cabem, sem deslizar para o lado", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await login(page);
  for (const v of ["calendario", "areas"]) {
    await open(page, `/roteiro-anual/${v}`);
    await expect(views(page)).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `vista ${v}`).toBeLessThanOrEqual(1);
  }
  await page.screenshot({ path: "test-results/rumo-areas-375.png", fullPage: true });
});

// Fase 2: um conteúdo, um painel; o estado é o mesmo nas duas vistas
const panel = (page: Page) => page.getByRole("dialog");
const radio = (page: Page, name: string) => panel(page).getByRole("radio", { name: new RegExp(`^${name}`) });

test("marcar nas Áreas vê-se no Calendário, e ao contrário (repõe no fim)", async ({ page }) => {
  await login(page);
  await open(page, "/roteiro-anual/areas");
  const row = page.getByRole("button", { name: /Abrir o detalhe$/ }).first();
  await expect(row).toBeVisible({ timeout: 20_000 });
  const label = (await row.getAttribute("aria-label"))!;
  const text = label.slice(0, label.lastIndexOf(":"));
  const original = /dominado/.test(label.slice(text.length)) ? "Dominado" : /em progresso/.test(label.slice(text.length)) ? "Em progresso" : "A aprender";
  const target = original === "Em progresso" ? "Dominado" : "Em progresso";
  await row.click();
  await expect(panel(page).getByRole("heading", { name: text })).toBeVisible();
  await radio(page, target).click();
  await expect(radio(page, target)).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Escape");

  // no Calendário (Por disciplina), o mesmo conteúdo tem o novo estado
  await page.getByRole("navigation", { name: "Vistas do Rumo do ano" }).getByRole("link", { name: "Calendário" }).click();
  await page.getByRole("tab", { name: "Por disciplina" }).click();
  const inCal = page.getByRole("button", { name: `${text}: ${target.toLowerCase()}. Abrir o detalhe`, exact: true }).first();
  await expect(inCal).toBeVisible({ timeout: 15_000 });
  // e ao contrário: repõe o estado original a partir do Calendário
  await inCal.click();
  await radio(page, original).click();
  await expect(radio(page, original)).toHaveAttribute("aria-checked", "true");
  await page.keyboard.press("Escape");
  await page.getByRole("navigation", { name: "Vistas do Rumo do ano" }).getByRole("link", { name: "Áreas" }).click();
  await expect(page.getByRole("button", { name: `${text}: ${original.toLowerCase()}. Abrir o detalhe`, exact: true }).first()).toBeVisible({ timeout: 15_000 });
});

test("o painel funciona por teclado", async ({ page }) => {
  await login(page);
  await open(page, "/roteiro-anual/areas");
  const row = page.getByRole("button", { name: /Abrir o detalhe$/ }).first();
  await page.mouse.move(0, 0); // teste de teclado: o rato fora do caminho
  await row.focus();
  await page.keyboard.press("Enter");
  await expect(panel(page).getByRole("radiogroup", { name: "Estado do conteúdo" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(panel(page)).toBeHidden();
});
