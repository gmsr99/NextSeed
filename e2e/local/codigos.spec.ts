import { test, expect, type Page } from "@playwright/test";
import { autoDismissOverlays, skipTours, open } from "../helpers";

// I-57 · Códigos de origem, contra o Supabase LOCAL do CI (dados fictícios).
// A equipa cria um código; uma conta nova criada a partir de /r/CODIGO fica
// com a origem; a página mostra 1 entrada, só números.
test.skip(process.env.E2E_LOCAL !== "1", "só no CI, com o Supabase local");
test.describe.configure({ mode: "serial" });

const CODE = `E2E${Date.now().toString(36).toUpperCase()}`.slice(0, 20);

async function entrar(page: Page, email: string, password: string) {
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(email);
  await page.locator("#login-password").fill(password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
}

test("I-57: a equipa cria um código e vê a linha com 0 entradas", async ({ page }) => {
  await entrar(page, process.env.E2E_EMAIL!, process.env.E2E_PASSWORD!);
  await open(page, "/equipa/codigos");
  await expect(page.getByRole("heading", { name: "Códigos de origem" })).toBeVisible();
  await page.getByLabel("Código").fill(CODE.toLowerCase());
  await page.getByLabel("Canal").selectOption("instagram");
  await page.getByRole("button", { name: "Criar código" }).click();
  await expect(page.getByRole("status")).toContainText(`Código ${CODE} criado`);
  const row = page.getByTestId("codigos").getByRole("row").filter({ hasText: CODE });
  await expect(row).toContainText("Instagram");
  await expect(row.getByRole("cell").nth(2)).toHaveText("0");
});

test("I-57: /r/CODIGO leva ao registo, guarda o código, e a conta nova fica com a origem", async ({ page, browser }) => {
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto(`/r/${CODE.toLowerCase()}`);
  await expect(page).toHaveURL(/\/login\?registo=1/);
  expect(await page.evaluate(() => sessionStorage.getItem("nexseed:origem"))).toBe(CODE);
  await expect(page.getByRole("tab", { name: "Criar conta" })).toHaveAttribute("aria-selected", "true");

  const email = `origem.${Date.now()}@exemplo.invalid`;
  await page.locator("#reg-family").fill("Família Exemplo");
  await page.locator("#reg-email").fill(email);
  await page.locator("#reg-password").fill(`Teste-${Date.now()}-x`);
  await page.locator("#consent").click();
  await page.getByRole("tabpanel").getByRole("button", { name: /criar conta/i }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
  expect(await page.evaluate(() => sessionStorage.getItem("nexseed:origem"))).toBeNull();

  // A equipa vê 1 entrada pelo código
  const ctx = await browser.newContext();
  const team = await ctx.newPage();
  await entrar(team, process.env.E2E_EMAIL!, process.env.E2E_PASSWORD!);
  await open(team, "/equipa/codigos");
  const row = team.getByTestId("codigos").getByRole("row").filter({ hasText: CODE });
  await expect(row.getByRole("cell").nth(2)).toHaveText("1");
  await expect(row.getByRole("cell").nth(3)).toHaveText("0");
  await ctx.close();
});

test("I-57: código inválido é ignorado em silêncio", async ({ page }) => {
  await skipTours(page);
  await page.goto("/login?origem=com%20espa%C3%A7o");
  await expect(page).toHaveURL(/\/login$/);
  expect(await page.evaluate(() => sessionStorage.getItem("nexseed:origem"))).toBeNull();
  await expect(page.getByText(/erro/i)).toHaveCount(0);
});
