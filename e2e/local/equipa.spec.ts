import { test, expect, type Page } from "@playwright/test";
import { autoDismissOverlays, skipTours, open } from "../helpers";

// Testes com o papel de EQUIPA verdadeiro, contra o Supabase LOCAL do CI
// (scripts/e2e-local/setup.mjs): utilizador de equipa e família fictícios,
// palavras-passe aleatórias desta execução, RLS real. Nunca a produção.
test.skip(process.env.E2E_LOCAL !== "1", "só no CI, com o Supabase local");
test.describe.configure({ mode: "serial" });

async function entrar(page: Page, email: string, password: string) {
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(email);
  await page.locator("#login-password").fill(password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
  await page.waitForLoadState("networkidle");
}
const equipa = (page: Page) => entrar(page, process.env.E2E_EMAIL!, process.env.E2E_PASSWORD!);
const familia = (page: Page) => entrar(page, process.env.E2E_FAMILIA_EMAIL!, process.env.E2E_FAMILIA_PASSWORD!);

test("Fórum (V-137, V-138): a equipa entra, escolhe o nome, aceita as regras e abre uma conversa", async ({ page }) => {
  await equipa(page);
  await open(page, "/forum");
  await expect(page.getByRole("heading", { name: "Fórum" })).toBeVisible();
  await page.getByRole("button", { name: "Começar" }).click();
  const dlg = page.getByRole("dialog");
  await dlg.locator("#forum-name").fill("Equipa de teste");
  await expect(dlg.getByRole("button", { name: "Entrar no Fórum" })).toBeDisabled();
  await dlg.getByRole("checkbox").click();
  await dlg.getByRole("button", { name: "Entrar no Fórum" }).click();
  await expect(dlg).toBeHidden();

  await page.getByRole("button", { name: "Abrir conversa" }).click();
  const nova = page.getByRole("dialog");
  await nova.getByLabel("Título").fill("Como organizam as férias de verão?");
  await nova.getByLabel("Texto").fill("Fazemos pausa em agosto. A Inês adora 🌊 e d'água.");
  await expect(nova.getByText("Escreveste o nome de uma criança. Queres trocar pela idade?")).toBeVisible();
  await nova.getByRole("button", { name: "Trocar pela idade" }).click();
  await expect(nova.getByLabel("Texto")).toHaveValue(/A criança de \d+ anos adora/);
  await nova.getByRole("button", { name: "Publicar" }).click();
  await expect(page).toHaveURL(/\/forum\/conversa\//);
  await page.locator("#forum-reply").fill("Nós também, e voltamos em setembro.");
  await page.getByRole("button", { name: "Responder" }).click();
  await expect(page.getByText("Nós também, e voltamos em setembro.")).toBeVisible();
});

test("Fórum fase B: pesquisa sem acentos e 'Já se falou disto?', com a RLS real", async ({ page }) => {
  await equipa(page);
  await open(page, "/forum");
  await page.getByRole("searchbox", { name: "Procurar no Fórum" }).fill("ferias");
  await expect(page.getByTestId("forum-resultado")).toHaveCount(1);
  // limpar primeiro: enquanto a nova pesquisa chega, o ecrã mostra a anterior
  await page.getByRole("searchbox", { name: "Procurar no Fórum" }).fill("");
  await expect(page.getByTestId("forum-resultado")).toHaveCount(0);
  // T-28: o teste já não depende da resposta do teste anterior (falhava de
  // vez em quando no CI). Responde aqui com uma palavra só desta resposta,
  // confirma depois de recarregar que ficou gravada e só então pesquisa.
  await page.getByRole("searchbox", { name: "Procurar no Fórum" }).fill("ferias");
  await page.getByTestId("forum-resultado").first().click();
  await expect(page).toHaveURL(/\/forum\/conversa\//);
  await page.locator("#forum-reply").fill("Voltamos sempre em outubro, depois das vindimas.");
  await page.getByRole("button", { name: "Responder" }).click();
  await expect(page.locator("#forum-reply")).toHaveValue("", { timeout: 15_000 });
  await expect(page.getByText("Voltamos sempre em outubro, depois das vindimas.")).toBeVisible({ timeout: 15_000 });
  await page.reload();
  await expect(page.getByText("Voltamos sempre em outubro, depois das vindimas.")).toBeVisible({ timeout: 15_000 });
  await open(page, "/forum");
  await expect(async () => {
    await page.getByRole("searchbox", { name: "Procurar no Fórum" }).fill("");
    await page.getByRole("searchbox", { name: "Procurar no Fórum" }).fill("vindimas");
    await expect(page.getByTestId("forum-resultado")).toContainText("numa resposta", { timeout: 5_000 });
  }).toPass({ timeout: 40_000 });
  await page.getByRole("searchbox", { name: "Procurar no Fórum" }).fill("");
  await page.getByRole("button", { name: "Abrir conversa" }).click();
  await page.getByRole("dialog").getByLabel("Título").fill("Férias de verão com crianças pequenas");
  await expect(page.getByTestId("forum-semelhantes")).toContainText("Como organizam as férias de verão?");
});

test("Páginas da equipa abrem para a equipa (moderação, programa, Financinhas, feedback, triagem)", async ({ page }) => {
  await equipa(page);
  for (const [path, heading] of [
    ["/forum/moderacao", "Moderação do Fórum"],
    ["/equipa/programa", "Programa de arranque"],
    ["/equipa/financinhas", "Feedback da Financinhas"],
    ["/admin/feedback", "Feedback da equipa"],
    ["/agenda/triagem", /Triagem da Agenda/],
    ["/equipa/retencao", "Contas inativas"],
    ["/equipa/funil", "Funil até ao primeiro plano"],
  ] as const) {
    await open(page, path);
    await expect(page.getByRole("heading", { name: heading }).first()).toBeVisible();
  }
});

test("Uma família não vê o Fórum fechado nem as páginas da equipa", async ({ page }) => {
  await familia(page);
  await open(page, "/forum");
  await expect(page.getByText("Fórum: em breve")).toBeVisible();
  for (const path of ["/equipa/programa", "/equipa/financinhas", "/admin/feedback"]) {
    await page.goto(path);
    await expect(page).not.toHaveURL(new RegExp(path));
  }
  // a conversa da equipa não se lê com o Fórum fechado (RLS real)
  await page.goto("/forum");
  await expect(page.getByText("Como organizam as férias de verão?")).toHaveCount(0);
});
