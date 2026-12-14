import { test, expect, type Page } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

// I-54: Para ti com rascunhos e Caixa de ferramentas (conta de demonstração).
test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

async function pretendTeam(page: Page) {
  await page.route("**/rest/v1/team_admins*", async (route) => {
    const single = (route.request().headers()["accept"] ?? "").includes("vnd.pgrst.object");
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(single ? { user_id: "equipa" } : [{ user_id: "equipa" }]) });
  });
}

test("família (telemóvel): só o revisto; a Caixa de ferramentas abre por tema", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await login(page);
  await open(page, "/para-ti");
  await expect(page.getByText("Cuidar de ti", { exact: true })).toBeVisible();
  await expect(page.getByText("Rascunho")).toHaveCount(0);
  await expect(page.getByText("Rotina sem rigidez")).toHaveCount(0);
  await page.getByRole("link", { name: /Caixa de ferramentas/ }).click();
  await page.getByRole("radio", { name: "limites" }).click();
  await expect(page.getByText("Dizer não sem culpa")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
  await page.goto("/para-ti/rotina-sem-rigidez");
  await expect(page).toHaveURL(/\/para-ti$/);
});

test("equipa: vê os percursos novos com a etiqueta Rascunho", async ({ page }) => {
  await pretendTeam(page);
  await login(page);
  await open(page, "/para-ti");
  // + 1 nas semanas em que a palavra da semana ainda é rascunho (muda com a data)
  const palavra = page.getByText("A palavra desta semana");
  await expect(palavra).toBeVisible();
  const palavraRascunho = await palavra.getByText("Rascunho").count();
  await expect(page.getByText("Rascunho")).toHaveCount(5 + palavraRascunho);
  await page.getByText("Rotina sem rigidez").click();
  // lote 2 (noite 4): as leituras existem, em rascunho, só para a equipa
  await page.getByText("Ritmo, não horário").first().click();
  await expect(page.getByText(/A ordem segura o dia/)).toBeVisible();
  await expect(page.getByText("Rascunho").first()).toBeVisible();
});
