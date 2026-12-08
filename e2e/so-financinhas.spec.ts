import { test, expect, type Page } from "@playwright/test";
import { hasCredentials, login, open, setFamily, setSpace } from "./helpers";

// Pendente da noite 1: o I-04 (planos), o I-51 (programa) e o I-52 (agenda na
// Google) com uma conta que usa SÓ a Financinhas. Usa a conta de demonstração
// com o espaço trocado e reposto no fim (só NexSeed, Financinhas da família
// desligada, como deixam os outros testes).
test.skip(!hasCredentials, "sem credenciais da conta de demonstração");
test.describe.configure({ mode: "serial" });

async function pretendTeam(page: Page) {
  await page.route("**/rest/v1/team_admins*", async (route) => {
    const single = (route.request().headers()["accept"] ?? "").includes("vnd.pgrst.object");
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(single ? { user_id: "equipa" } : [{ user_id: "equipa" }]) });
  });
}

test("só Financinhas, família: não vê planos, programa nem agenda na Google, e nada parte", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await login(page);
  await setFamily(page, true);
  await setSpace(page, "financinhas", true);
  await setSpace(page, "nexseed", false);

  await open(page, "/financinhas");
  await expect(page).toHaveURL(/\/financinhas$/);
  await page.goto("/planos");
  await expect(page).toHaveURL(/\/financinhas$/, { timeout: 15_000 });
  await page.goto("/equipa/programa");
  await expect(page).toHaveURL(/\/financinhas$/, { timeout: 15_000 });
  await page.goto("/calendar");
  await expect(page).toHaveURL(/\/financinhas$/, { timeout: 15_000 });
  await open(page, "/settings");
  await expect(page.getByRole("heading", { name: "Definições" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Plano e pagamento" })).toHaveCount(0);
  await expect(page.getByTestId("agenda-google")).toHaveCount(0);
  await expect(page.getByTestId("programa-cartao")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("só Financinhas, equipa: planos e programa abrem no espaço dela; a agenda na Google não aparece", async ({ page }) => {
  await pretendTeam(page);
  await login(page);
  await open(page, "/settings");
  await expect(page.getByRole("heading", { name: "Plano e pagamento" })).toBeVisible();
  await expect(page.getByTestId("agenda-google")).toHaveCount(0);
  await open(page, "/planos");
  await expect(page.getByRole("heading", { name: "Planos" })).toBeVisible();
  await open(page, "/equipa/programa");
  await expect(page.getByRole("heading", { name: "Programa de arranque" })).toBeVisible();
  // o menu Equipa do espaço Financinhas leva ao programa
  await open(page, "/financinhas");
  await page.getByRole("navigation", { name: "Financinhas" }).getByRole("button", { name: "Equipa", exact: true }).click();
  await expect(page.getByRole("menuitem", { name: "Programa de arranque" })).toBeVisible();
});

test("repor a conta de demonstração", async ({ page }) => {
  await login(page);
  await setSpace(page, "nexseed", true);
  await setSpace(page, "financinhas", false);
  await setFamily(page, false);
  await open(page, "/");
  await expect(page.getByRole("heading", { name: /Hoje|A próxima semana/ })).toBeVisible();
});
