import { test, expect, type Page } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

// I-04: com a faturação desligada, o cartão "Plano e pagamento" e a página
// /planos só aparecem à equipa. A conta de demonstração NÃO é da equipa; para
// o caso "é da equipa" simula-se no browser a resposta de team_admins (como em
// equipa.spec.ts). A RLS no servidor não muda.
test.skip(!hasCredentials, "sem credenciais da conta de demonstração");
test.describe.configure({ mode: "serial" });

async function pretendTeam(page: Page) {
  await page.route("**/rest/v1/team_admins*", async (route) => {
    const single = (route.request().headers()["accept"] ?? "").includes("vnd.pgrst.object");
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(single ? { user_id: "equipa" } : [{ user_id: "equipa" }]) });
  });
}

for (const vp of [{ name: "computador", width: 1280, height: 800 }, { name: "telemóvel", width: 375, height: 812 }]) {
  test(`${vp.name}: quem não é da equipa não vê o cartão nem /planos`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await login(page);
    await open(page, "/settings");
    await expect(page.getByRole("heading", { name: "Privacidade e dados" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Plano e pagamento" })).toHaveCount(0);
    await page.goto("/planos");
    await expect(page).toHaveURL(/\/$/, { timeout: 15_000 });
    await expect(page.getByRole("heading", { name: "Planos" })).toHaveCount(0);
  });
}

test("equipa: vê o cartão e a página, com a nota de que nada é cobrado", async ({ page }) => {
  await pretendTeam(page);
  await login(page);
  await open(page, "/settings");
  const card = page.getByRole("region", { name: "Plano e pagamento" });
  await expect(card).toBeVisible();
  await expect(card.getByText("Os pagamentos ainda não estão ligados")).toBeVisible();
  await expect(card.getByText("Cancelas quando quiseres. Os teus registos ficam sempre contigo.")).toBeVisible();
  await card.getByRole("link", { name: "Escolher plano" }).click();
  await expect(page).toHaveURL(/\/planos$/);
  await expect(page.getByRole("heading", { name: "Planos" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Comunidade" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Família" })).toBeVisible();
  // a matriz: o Fórum no grátis, o Portefólio no pago
  await expect(page.getByRole("region", { name: "Comunidade" }).getByText("Fórum")).toBeVisible();
  await expect(page.getByRole("region", { name: "Família" }).getByText("Portefólio")).toBeVisible();
  // sem chave do Stripe ligada, não há preço nem botão ativo
  await page.getByRole("radio", { name: "Anual" }).click();
  await expect(page.getByRole("radio", { name: "Anual" })).toHaveAttribute("aria-checked", "true");
  // telemóvel: cabe sem deslocar para o lado
  await page.setViewportSize({ width: 375, height: 812 });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
