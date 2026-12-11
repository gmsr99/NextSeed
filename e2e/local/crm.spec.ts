import { test, expect, type Page } from "@playwright/test";
import { autoDismissOverlays, skipTours, open } from "../helpers";

// I-56 · CRM da equipa, contra o Supabase LOCAL do CI (dados fictícios criados
// e deixados na base local, que se apaga no fim da execução).
test.skip(process.env.E2E_LOCAL !== "1", "só no CI, com o Supabase local");
test.describe.configure({ mode: "serial" });

const ORG = `Comunidade Exemplo ${Date.now().toString(36)}`;

async function equipa(page: Page) {
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(process.env.E2E_EMAIL!);
  await page.locator("#login-password").fill(process.env.E2E_PASSWORD!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
}

test("I-56: criar organização e oportunidade; registo rápido 'Sem resposta' cria a tarefa (no máximo 6 toques de seleção)", async ({ page }) => {
  // Cada passo com o seu tempo: se falhar, o CI diz qual
  page.setDefaultTimeout(20_000);
  await equipa(page);
  await open(page, "/equipa/crm/lista");
  await page.getByLabel("Nome da organização").fill(ORG);
  await page.getByLabel("Canal").selectOption("instagram");
  await page.getByRole("button", { name: "Criar", exact: true }).click();
  await expect(page, "abre a ficha da organização criada").toHaveURL(/\/equipa\/crm\/org\//, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: ORG }), "título da ficha").toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: "Nova oportunidade" }).click();
  await expect(page.getByText(/Próximo: Primeiro contacto/), "oportunidade com a próxima ação").toBeVisible({ timeout: 20_000 });

  // Registo rápido: 1 Registar · 2 organização · 3 tipo · 4 resultado · 5 Guardar
  let toques = 0;
  const toca = async (l: ReturnType<Page["getByRole"]>) => { toques++; await l.click(); };
  await toca(page.getByRole("button", { name: "Registar contacto" }));
  const dlg = page.getByRole("dialog");
  await dlg.getByLabel("Pesquisar organização").fill(ORG.slice(-6));
  await toca(dlg.getByRole("button", { name: new RegExp(ORG) }));
  await toca(dlg.getByRole("button", { name: "Mensagem", exact: true }));
  await toca(dlg.getByRole("button", { name: "Sem resposta", exact: true }));
  await toca(dlg.getByRole("button", { name: "Guardar" }));
  await expect(dlg.getByRole("status"), "tarefa criada no registo rápido").toContainText("Próximo: Novo contacto", { timeout: 20_000 });
  expect(toques).toBeLessThanOrEqual(6);
});

test("I-56: no Quadro, passar a Ativa sem código mostra a mensagem e o atalho para criar um", async ({ page }) => {
  await equipa(page);
  await open(page, "/equipa/crm/quadro");
  page.setDefaultTimeout(20_000);
  await page.getByLabel(`Mudar fase de ${ORG}`).selectOption("ativa");
  await expect(page.getByRole("alert"), "mensagem do código em falta").toContainText("Uma parceria ativa precisa de um código de origem.");
  await expect(page.getByRole("button", { name: "Criar código" })).toBeVisible();
});

test("I-56: a família não entra no CRM", async ({ page }) => {
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(process.env.E2E_FAMILIA_EMAIL!);
  await page.locator("#login-password").fill(process.env.E2E_FAMILIA_PASSWORD!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
  await page.goto("/equipa/crm");
  await expect(page).not.toHaveURL(/\/equipa\/crm/, { timeout: 15_000 });
});
