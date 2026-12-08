import { test, expect } from "@playwright/test";

// Sem login: o essencial que tem de funcionar em qualquer browser (no CI corre
// no WebKit, o motor do Safari, contra nexseed.pt). Não mexe em dados.

for (const vp of [{ name: "computador", width: 1280, height: 800 }, { name: "telemóvel", width: 375, height: 812 }]) {
  test(`${vp.name}: o login abre, o aviso de cookies fecha e nada sai do ecrã`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/login");
    await expect(page.locator("#login-email")).toBeVisible({ timeout: 30_000 });
    const aceitar = page.getByRole("button", { name: "Aceitar", exact: true });
    if (await aceitar.isVisible()) {
      await aceitar.click();
      await expect(aceitar).toBeHidden();
    }
    await page.getByRole("tab", { name: "Criar conta" }).click();
    await expect(page.getByRole("tab", { name: "Criar conta" })).toHaveAttribute("aria-selected", "true");
    await page.getByRole("tab", { name: "Entrar" }).click();
    await page.locator("#login-email").fill("ninguem@exemplo.invalid");
    await expect(page.locator("#login-email")).toHaveValue("ninguem@exemplo.invalid");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

test("páginas protegidas levam ao login (planos, programa, agenda)", async ({ page }) => {
  for (const path of ["/planos", "/equipa/programa", "/calendar", "/settings"]) {
    // a app redireciona logo para o login; no WebKit isso interrompe o goto (não é erro)
    await page.goto(path, { waitUntil: "commit" }).catch(() => undefined);
    await expect(page).toHaveURL(/\/login$/, { timeout: 30_000 });
  }
});

test("Política de Privacidade abre sem login", async ({ page }) => {
  await page.goto("/privacidade");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 30_000 });
});
