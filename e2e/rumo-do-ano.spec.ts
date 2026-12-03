import { test, expect } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

// P-35: o Rumo do ano abre com o ano de relance (disciplina × período) e um
// toque leva à lista onde se marca o que foi dado.
test("P-35 · Rumo do ano abre com a divisão anual por disciplina e período", async ({ page }) => {
  await login(page);
  await open(page, "/roteiro-anual");
  await expect(page.getByRole("tab", { name: "O ano", selected: true })).toBeVisible();
  const table = page.getByRole("table");
  await expect(table.getByRole("columnheader", { name: "1.º período" })).toBeVisible();
  await expect(table.getByRole("columnheader", { name: "3.º período" })).toBeVisible();
  await expect(table.getByRole("rowheader").first()).toBeVisible();
  await table.getByRole("button").first().click();
  await expect(page.getByRole("tab", { name: "Por disciplina", selected: true })).toBeVisible();
});
