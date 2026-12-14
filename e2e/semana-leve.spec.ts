import { test, expect } from "@playwright/test";
import { hasCredentials, login } from "./helpers";

test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

// V-68: "Semana difícil? Fiquem só com o essencial" põe o resto da semana em
// "Semana leve" (num só pedido, migração 046) e "Voltar ao plano normal" desfaz.
test("V-68 · Semana difícil e voltar ao plano normal", async ({ page }) => {
  // quarta-feira de uma semana com plano guardado na conta de demonstração
  // (7 a 11 dez 2026): o teste não depende do dia em que corre
  await page.clock.setFixedTime(new Date("2026-12-09T10:00:00"));
  await login(page);
  const rpc: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/rpc/set_plan_item_titles")) rpc.push(r.method()); });
  await page.getByRole("button", { name: /Semana difícil/ }).click();
  await page.getByRole("button", { name: "Sim, semana leve" }).click();
  await expect(page.getByRole("button", { name: "Voltar ao plano normal" })).toBeVisible();
  expect(rpc).toHaveLength(1);
  await page.getByRole("button", { name: "Voltar ao plano normal" }).click();
  await expect(page.getByRole("button", { name: /Semana difícil/ })).toBeVisible();
  expect(rpc).toHaveLength(2);
});
