import { test, expect, type Page } from "@playwright/test";
import { execFileSync } from "node:child_process";
import { hasCredentials, login, open } from "./helpers";

// I-52: "Ver na Google Calendar". Só a equipa vê o cartão enquanto
// calendar_sync_open = false; a equipa é simulada no browser (a RLS no
// servidor não muda: o endereço é do adulto da conta de demonstração).
// Precisa da migração 052 e da função calendar-feed na produção. No fim, os
// endereços de teste são apagados (scripts/e2e-agenda.mjs).
test.skip(!hasCredentials, "sem credenciais da conta de demonstração");
// Os scripts de preparação usam a Keychain do Mac: não correm no CI
test.skip(!!process.env.CI, "precisa da Keychain do Mac");
test.describe.configure({ mode: "serial" });

const limpar = () => execFileSync("node", ["scripts/e2e-agenda.mjs"], { encoding: "utf8" });
test.afterAll(() => { limpar(); });

async function pretendTeam(page: Page) {
  await page.route("**/rest/v1/team_admins*", async (route) => {
    const single = (route.request().headers()["accept"] ?? "").includes("vnd.pgrst.object");
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(single ? { user_id: "equipa" } : [{ user_id: "equipa" }]) });
  });
}

test("quem não é da equipa não vê o cartão", async ({ page }) => {
  limpar();
  await login(page);
  await open(page, "/calendar");
  await expect(page.getByRole("tab", { name: "Minha família" })).toBeVisible();
  await expect(page.getByTestId("agenda-google")).toHaveCount(0);
  await open(page, "/settings");
  await expect(page.getByTestId("agenda-google")).toHaveCount(0);
});

test("criar o endereço, ler o .ics, desligar → 404", async ({ page, request }) => {
  await pretendTeam(page);
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await login(page);
  await open(page, "/calendar");
  const card = page.getByTestId("agenda-google");
  await expect(card.getByRole("heading", { name: "Ver na Google Calendar" })).toBeVisible();
  await expect(card.getByRole("switch", { name: "Mostrar os nomes das crianças" })).toHaveAttribute("aria-checked", "false");
  await card.getByRole("button", { name: "Criar endereço" }).click();
  const input = card.getByLabel(/O vosso endereço/);
  await expect(input).toBeVisible();
  const url = await input.inputValue();
  expect(url).toMatch(/\/functions\/v1\/calendar-feed\/[A-Za-z0-9_-]{43}\.ics$/);
  await expect(card.getByText("A Google atualiza de algumas em algumas horas", { exact: false })).toBeVisible();
  const google = await card.getByRole("link", { name: "Abrir na Google Calendar" }).getAttribute("href");
  expect(google).toBe(`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(url.replace(/^https:\/\//, "webcal://"))}`);
  await card.getByRole("button", { name: "Copiar" }).click();
  await expect(card.getByRole("button", { name: "Copiado" })).toBeVisible();

  // o calendário lê o endereço (sem login, sem cookies)
  const res = await request.get(url);
  expect(res.status()).toBe(200);
  expect(res.headers()["content-type"]).toContain("text/calendar");
  // a função não põe cookies; a Cloudflare do Supabase pode pôr o seu (__cf_bm), em todas as funções
  const cookies = (res.headers()["set-cookie"] ?? "").split("\n").filter(Boolean);
  expect(cookies.filter((c) => !c.startsWith("__cf_bm="))).toEqual([]);
  const body = await res.text();
  expect(body).toContain("BEGIN:VCALENDAR");
  expect(body).toContain("TZID:Europe/Lisbon");

  // token errado → 404 genérico
  const wrong = await request.get(url.replace(/[A-Za-z0-9_-]{43}\.ics$/, `${"A".repeat(43)}.ics`));
  expect(wrong.status()).toBe(404);

  // desligar → o mesmo endereço passa a 404
  await card.getByRole("button", { name: "Desligar" }).click();
  await expect(card.getByRole("button", { name: "Criar endereço" })).toBeVisible();
  const gone = await request.get(url);
  expect(gone.status()).toBe(404);
  expect(await gone.text()).toBe("not found");
});

test("ligar os nomes pede confirmação (telemóvel, em Definições)", async ({ page }) => {
  await pretendTeam(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await login(page);
  await open(page, "/settings");
  const card = page.getByTestId("agenda-google");
  await card.scrollIntoViewIfNeeded();
  await card.getByRole("switch", { name: "Mostrar os nomes das crianças" }).click();
  const dlg = page.getByRole("alertdialog");
  await expect(dlg).toContainText("ficam também guardados na vossa conta Google");
  await dlg.getByRole("button", { name: "Manter só as iniciais" }).click();
  await expect(card.getByRole("switch", { name: "Mostrar os nomes das crianças" })).toHaveAttribute("aria-checked", "false");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(1);
});
