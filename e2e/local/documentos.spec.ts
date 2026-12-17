import { test, expect, type Browser, type Page } from "@playwright/test";
import { autoDismissOverlays, skipTours } from "../helpers";

// R-19 fase b · Documentos para a escola guardados na conta, contra o Supabase
// LOCAL do CI (dados fictícios, com a migração 063 verdadeira). Família de
// teste: C1 e C2. A ficha grava sozinha e aparece noutro "aparelho"; um
// rascunho antigo do aparelho só passa para a conta quando o adulto escolhe;
// "Apagar estes documentos" apaga da conta. Sem IA: nenhum pedido a /functions/v1/.
test.skip(process.env.E2E_LOCAL !== "1", "só no CI, com o Supabase local");
test.describe.configure({ mode: "serial" });

const API = process.env.E2E_LOCAL_API!;
const SR = process.env.E2E_LOCAL_SR!;
const rest = async (path: string) => {
  const r = await fetch(`${API}/rest/v1/${path}`, { headers: { apikey: SR, Authorization: `Bearer ${SR}` } });
  return r.json();
};

async function entrar(browser: Browser): Promise<{ page: Page; funcs: string[]; close: () => Promise<void> }> {
  const ctx = await browser.newContext({ locale: "pt-PT" });
  const page = await ctx.newPage();
  const funcs: string[] = [];
  page.on("request", (r) => { if (r.url().includes("/functions/v1/")) funcs.push(r.url()); });
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(process.env.E2E_FAMILIA_EMAIL!);
  await page.locator("#login-password").fill(process.env.E2E_FAMILIA_PASSWORD!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
  return { page, funcs, close: () => ctx.close() };
}

async function abrir(page: Page) {
  await page.goto("/documentos-escola", { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("documentos-conta")).toBeVisible({ timeout: 30_000 });
}

test("R-19 fase b: a ficha grava na conta e aparece noutro aparelho", async ({ browser }) => {
  const a = await entrar(browser);
  await abrir(a.page);
  await a.page.getByRole("tab", { name: "Ficha da família" }).click();
  await a.page.locator("#ficha-agrupamento").fill("Agrupamento Ficticio CI");
  await expect(a.page.getByTestId("docs-gravacao")).toContainText(/Guardado às/, { timeout: 15_000 });
  // Com a conta, nada fica no aparelho
  expect(await a.page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("nexseed:docs-escola")).length)).toBe(0);
  expect(a.funcs).toEqual([]);
  await a.close();

  const b = await entrar(browser);
  await abrir(b.page);
  await b.page.getByRole("tab", { name: "Ficha da família" }).click();
  await expect(b.page.locator("#ficha-agrupamento")).toHaveValue("Agrupamento Ficticio CI");
  await b.close();

  const rows = await rest("school_documents?select=kind,period,data,updated_by");
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ kind: "ficha", period: "", data: { agrupamento: "Agrupamento Ficticio CI" } });
  expect(rows[0].updated_by).toBeTruthy();
});

test("R-19 fase b: o rascunho do aparelho só vai para a conta quando o adulto escolhe", async ({ browser }) => {
  // As crianças da família de teste (a da equipa também tem uma C1 e uma C2)
  const users = await (await fetch(`${API}/auth/v1/admin/users`, { headers: { apikey: SR, Authorization: `Bearer ${SR}` } })).json();
  const uid = (users.users as { id: string; email: string }[]).find((u) => u.email === process.env.E2E_FAMILIA_EMAIL)!.id;
  const [fam] = (await rest(`families?select=id&user_id=eq.${uid}`)) as { id: string }[];
  const kids = (await rest(`children?select=id,name&family_id=eq.${fam.id}`)) as { id: string; name: string }[];
  const c2 = kids.find((k) => k.name === "C2")!;
  const a = await entrar(browser);
  await a.page.evaluate((id) => {
    localStorage.setItem(`nexseed:docs-escola:v1:projeto:${id}:2026/2027`, JSON.stringify({
      anoLetivo: "2026/2027", texts: { enquadramento: "Rascunho antigo do aparelho" }, curriculo: [],
    }));
  }, c2.id);
  await abrir(a.page);
  const caixa = a.page.getByTestId("aparelho-para-conta");
  await expect(caixa).toContainText("Projeto educativo 2026/2027");
  await expect(caixa).toContainText("data desconhecida");
  // Antes de escolher, nada foi para a conta
  expect(await rest("school_documents?select=id&kind=eq.projeto")).toHaveLength(0);
  await caixa.getByRole("button", { name: "Guardar na conta o que está neste aparelho" }).click();
  await expect(caixa).toHaveCount(0);
  const rows = await rest("school_documents?select=child_id,period,data&kind=eq.projeto");
  expect(rows).toEqual([{ child_id: c2.id, period: "2026/2027", data: expect.objectContaining({ texts: { enquadramento: "Rascunho antigo do aparelho" } }) }]);
  // Não volta a perguntar
  await a.page.reload();
  await expect(a.page.getByTestId("documentos-conta")).toBeVisible({ timeout: 30_000 });
  await expect(a.page.getByTestId("aparelho-para-conta")).toHaveCount(0);

  // "Apagar estes documentos": confirmação na página; a conta fica vazia, o aparelho não muda
  const sec = a.page.getByTestId("documentos-conta");
  await sec.getByRole("button", { name: "Apagar estes documentos" }).click();
  await sec.getByRole("button", { name: "Cancelar" }).click();
  expect((await rest("school_documents?select=id")).length).toBe(2);
  await sec.getByRole("button", { name: "Apagar estes documentos" }).click();
  await sec.getByRole("button", { name: "Apagar", exact: true }).click();
  await expect(sec).toContainText("Os documentos foram apagados da conta.");
  expect(await rest("school_documents?select=id")).toHaveLength(0);
  expect(await a.page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes("docs-escola:v1:projeto:")).length)).toBe(1);
  expect(a.funcs).toEqual([]);
  await a.close();
});
