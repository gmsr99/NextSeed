import { test, expect, type Page } from "@playwright/test";
import { hasCredentials, login, open, setFamily, setSpace } from "./helpers";

// I-45, revisão de 5 dez: as páginas da equipa abrem em qualquer espaço, mas só
// para quem é da equipa. A conta de demonstração NÃO é da equipa (e não deve
// passar a ser: veria o feedback real das famílias). Para o caso "é da equipa",
// o teste simula no browser a resposta de team_admins; a RLS no servidor fica
// igual, por isso as listas vêm vazias, mas a navegação é a verdadeira.
test.skip(!hasCredentials, "sem credenciais da conta de demonstração");
test.describe.configure({ mode: "serial" });

async function pretendTeam(page: Page) {
  await page.route("**/rest/v1/team_admins*", async (route) => {
    const single = (route.request().headers()["accept"] ?? "").includes("vnd.pgrst.object");
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(single ? { user_id: "equipa" } : [{ user_id: "equipa" }]) });
  });
}

test("equipa só com a Financinhas: abre a triagem e o feedback, no espaço dela", async ({ page }) => {
  await pretendTeam(page);
  await login(page);
  await setFamily(page, true);
  await setSpace(page, "financinhas", true);
  await setSpace(page, "nexseed", false);

  await open(page, "/agenda/triagem");
  await expect(page).toHaveURL(/\/agenda\/triagem$/);
  await expect(page.getByRole("heading", { name: /Triagem da Agenda/ })).toBeVisible();
  await expect(page.getByText("Financinhas · da NexSeed")).toBeVisible();

  await open(page, "/admin/feedback");
  await expect(page).toHaveURL(/\/admin\/feedback$/);
  await expect(page.getByRole("heading", { name: "Feedback da equipa" })).toBeVisible();

  // a entrada "Equipa" do menu da Financinhas leva às duas páginas
  await open(page, "/financinhas");
  await page.getByRole("navigation", { name: "Financinhas" }).getByRole("button", { name: "Equipa", exact: true }).click();
  await page.getByRole("menuitem", { name: "Triagem da Agenda" }).click();
  await expect(page).toHaveURL(/\/agenda\/triagem$/);

  // telemóvel: a mesma entrada no menu
  await page.setViewportSize({ width: 390, height: 844 });
  await open(page, "/financinhas");
  await page.getByRole("button", { name: "Abrir o menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Feedback das famílias" }).click();
  await expect(page).toHaveURL(/\/admin\/feedback$/);
});

test("quem não é da equipa continua sem acesso (e sem a entrada Equipa); repor", async ({ page }) => {
  await login(page);
  await open(page, "/financinhas");
  await expect(page.getByRole("button", { name: "Equipa", exact: true })).toHaveCount(0);
  await page.goto("/agenda/triagem");
  await expect(page).toHaveURL(/\/financinhas$/);
  await page.goto("/admin/feedback");
  await expect(page).toHaveURL(/\/financinhas$/);
  // repor a conta de demonstração: só NexSeed, família sem Financinhas
  await setSpace(page, "nexseed", true);
  await setSpace(page, "financinhas", false);
  await setFamily(page, false);
});
