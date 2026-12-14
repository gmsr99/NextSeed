import { test, expect } from "@playwright/test";
import { hasCredentials, login } from "./helpers";

test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

// T-17: na semana da criança, cada atividade tem largura para o texto e a caixa
// de marcar fica dentro do cartão, em portátil e em telemóvel.
for (const viewport of [{ width: 900, height: 900 }, { width: 1280, height: 900 }, { width: 390, height: 844 }]) {
  test(`T-17 · Mostrar à criança cabe em ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    // numa semana com plano guardado na conta de demonstração (como o P-44)
    await page.clock.setFixedTime(new Date("2026-12-09T10:00:00"));
    await login(page);
    await page.goto("/semana-da-crianca");
    await page.waitForLoadState("networkidle");
    const items = page.locator("section[aria-label] button[aria-pressed]");
    await expect(items.first()).toBeVisible();
    const n = Math.min(await items.count(), 8);
    for (let i = 0; i < n; i++) {
      const box = (await items.nth(i).boundingBox())!;
      expect(box.width).toBeGreaterThanOrEqual(Math.min(220, viewport.width - 40));
      const check = (await items.nth(i).locator("span").last().boundingBox())!;
      expect(check.x + check.width).toBeLessThanOrEqual(box.x + box.width + 1);
    }
  });
}

// P-44: "Ver o dia" mostra as atividades em detalhe (objetivo, explicação, materiais).
// T-29: o teste não depende do dia em que corre nem do texto do plano. Fixa o
// relógio do browser numa semana com plano guardado na conta de demonstração
// (7 a 11 dez 2026) e confirma só a estrutura. Ao domingo não há "Ver o dia".
// As datas ficam no passado: com o relógio à frente do servidor, a sessão expira.
const SEMANA_COM_PLANO = [
  { dia: "segunda", quando: "2026-12-07T10:00:00", titulo: /segunda-feira, 7 de dezembro/i },
  { dia: "sexta", quando: "2026-12-11T10:00:00", titulo: /sexta-feira, 11 de dezembro/i },
];
for (const { dia, quando, titulo } of SEMANA_COM_PLANO) {
  test(`P-44 · Ver o dia abre as atividades em detalhe (${dia})`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(quando));
    await login(page);
    const ver = page.getByRole("button", { name: /Ver o dia/ });
    await expect(ver).toBeEnabled({ timeout: 20_000 });
    await ver.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: titulo })).toBeVisible();
    await expect(dialog.locator("article").first()).toBeVisible();
    await expect(dialog.getByText("Objetivo:").first()).toBeVisible();
    await expect(dialog.getByText("Para explicar").first()).toBeVisible();
    await expect(dialog.getByText("Materiais:").first()).toBeVisible();
    await dialog.getByRole("button", { name: "Fechar" }).last().click();
    await expect(dialog).toBeHidden();
  });
}

test("P-44 · ao domingo não há Ver o dia", async ({ page }) => {
  // Domingo no passado: um relógio à frente do servidor faz a sessão parecer expirada
  await page.clock.setFixedTime(new Date("2026-12-06T10:00:00"));
  await login(page);
  // ao fim de semana o Início pode oferecer o fecho da semana numa janela
  const janela = page.getByRole("dialog");
  if (await janela.first().waitFor({ timeout: 5_000 }).then(() => true, () => false)) {
    await page.keyboard.press("Escape");
    await expect(janela).toHaveCount(0);
  }
  await expect(page.getByRole("heading", { name: /A próxima semana|Hoje/ }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Ver o dia/ })).toHaveCount(0);
});
