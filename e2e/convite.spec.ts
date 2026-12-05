import { test, expect } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { hasCredentials, autoDismissOverlays } from "./helpers";

test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

// I-45 fase 3: quem aceita um convite escolhe o que usa. Convidado fictício
// (teste.convite@nexseed.pt) na família de demonstração; a sessão do convite
// vem de scripts/e2e-convite.mjs, sem emails.
test("convite: depois de aceitar, escolhe o espaço e entra nele", async ({ page }) => {
  const s = JSON.parse(execFileSync("node", ["scripts/e2e-convite.mjs"]).toString());
  await autoDismissOverlays(page);
  await page.goto(`/accept-invite#access_token=${s.access_token}&refresh_token=${s.refresh_token}&expires_in=${s.expires_in}&token_type=bearer&type=invite`);
  const pw = `T-${Math.random().toString(36).slice(2)}-${Date.now()}`;
  await page.locator("#password").fill(pw);
  await page.locator("#confirm").fill(pw);
  await page.getByRole("button", { name: "Criar conta e entrar" }).click();
  // A família de demonstração tem a Financinhas desligada: vem marcada a NexSeed
  const group = page.getByRole("radiogroup", { name: "O que querem usar" });
  await expect(group).toBeVisible({ timeout: 20_000 });
  await expect(group.getByRole("radio", { name: /^NexSeed/ })).toHaveAttribute("aria-checked", "true");
  await group.getByRole("radio", { name: /^NexSeed/ }).click();
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page).toHaveURL(/\/$/, { timeout: 20_000 });
  // a escolha ficou guardada: nas Definições, só a NexSeed
  await page.goto("/settings");
  await expect(page.locator("#space-nexseed")).toHaveAttribute("aria-checked", "true");
  await expect(page.locator("#space-financinhas")).toHaveAttribute("aria-checked", "false");
});
