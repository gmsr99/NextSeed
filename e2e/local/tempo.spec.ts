import { test, expect, type Page } from "@playwright/test";
import { autoDismissOverlays, skipTours } from "../helpers";

// P-04 · Tempo de estudo por criança e verão, contra o Supabase LOCAL do CI
// (dados fictícios, com a migração 060). Família de teste: C1 (2.º ano) e
// C2 (pré-escolar). C1 fica com 30 min por dia, C2 sem escolha, e a família
// liga o verão (15 jun a 15 set, menos um terço). A IA é simulada: responde a
// cada bloco do pedido que a app montou. Nada se guarda no plano.
test.skip(process.env.E2E_LOCAL !== "1", "só no CI, com o Supabase local");
test.describe.configure({ mode: "serial" });

async function entrar(page: Page, iso: string, prompts: string[]) {
  // Com o relógio no futuro, a sessão conta a validade a partir do relógio do teste
  await page.route("**/auth/v1/token**", async (route) => {
    const res = await route.fetch();
    const body = await res.json().catch(() => null);
    if (body && typeof body === "object") delete (body as Record<string, unknown>).expires_at;
    await route.fulfill({ response: res, json: body });
  });
  // IA simulada: uma atividade por bloco [Bn] do pedido
  await page.route("**/functions/v1/generate-weekly-plan", async (route) => {
    const prompt = String((route.request().postDataJSON() as { prompt?: string })?.prompt ?? "");
    prompts.push(prompt);
    const lines = prompt.split("\n").filter((l) => /^\d+\. \[B\d+\]/.test(l));
    const text = JSON.stringify(lines.map((l, i) => ({
      slot: l.match(/\[(B\d+)\]/)![1], discipline: l.match(/\((\w+)\)/)?.[1],
      title: `Atividade ${i + 1}`, description: "Objetivo: praticar. Fazer isto.", materials: [], portfolio: "", theme: i === 0 ? "Teste" : "",
    })));
    await route.fulfill({ json: { text } });
  });
  await page.clock.setFixedTime(new Date(iso));
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(process.env.E2E_FAMILIA_EMAIL!);
  await page.locator("#login-password").fill(process.env.E2E_FAMILIA_PASSWORD!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
}

/** Gera o plano da semana seguinte e conta, para cada criança, os blocos da segunda. */
async function gerarEContar(page: Page) {
  await page.goto("/weekly-planner", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /Gerar o plano da semana/ }).click();
  await expect(page.locator('[data-tour="plano-preview"]')).toBeVisible({ timeout: 60_000 });
  const contar = async (nome: string) => {
    await page.getByRole("tab", { name: nome, exact: true }).click();
    const seg = page.getByRole("tabpanel").getByTestId("plano-dia-1");
    const itens = seg.locator('[data-plan-item]:not([data-plan-item="reading"])');
    const total = await itens.count();
    const opcionais = await itens.filter({ hasText: "se houver tempo" }).count();
    return { total, contam: total - opcionais };
  };
  return { c1: await contar("C1"), c2: await contar("C2") };
}

test("P-04: C1 com 30 min e o verão ligado (gravam na base de dados)", async ({ page }) => {
  await entrar(page, "2027-07-06T10:00:00", []);
  await page.goto("/children", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Editar" }).first().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByLabel("Nome")).toHaveValue("C1");
  await dialog.getByRole("combobox", { name: "Quanto tempo de estudo por dia?" }).click();
  await page.getByRole("option", { name: "Cerca de 30 min" }).click();
  await dialog.getByRole("button", { name: "Guardar" }).click();
  await expect(dialog).toBeHidden();

  await page.goto("/weekly-planner", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Ajustar a semana" }).click();
  const semana = page.getByRole("dialog", { name: "A nossa semana" });
  await semana.getByRole("switch", { name: "No verão, menos tempo?" }).click();
  await expect(semana.getByLabel("De", { exact: true })).toHaveValue(/-06-15$/);
  await expect(semana.getByLabel("a", { exact: true })).toHaveValue(/-09-15$/);
  await semana.getByRole("button", { name: "Guardar" }).click();
  await expect(semana).toBeHidden();
  await expect(page.getByText(/no verão \(15 jun a 15 set\), menos um terço/).first()).toBeVisible();

  // Depois de recarregar, as escolhas continuam lá
  await page.goto("/children", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Editar" }).first().click();
  await expect(page.getByRole("dialog").getByRole("combobox", { name: "Quanto tempo de estudo por dia?" })).toHaveText(/Cerca de 30 min/);
});

test("P-04: semana de julho (verão): C1 com 2 blocos, C2 com 2", async ({ page }) => {
  const prompts: string[] = [];
  await entrar(page, "2027-07-06T10:00:00", prompts);
  const n = await gerarEContar(page);
  expect(n.c1).toEqual({ total: 2, contam: 2 });
  expect(n.c2).toEqual({ total: 2, contam: 2 });
  // O pedido à IA leva os minutos de cada criança e nenhum nome
  const p = prompts.find((x) => /\[B\d+\]/.test(x))!;
  expect(p).toMatch(/\] Criança A \|[^\n]*~15 min/);
  expect(p).toMatch(/\] Criança B \|[^\n]*~12 min/);
  expect(p).not.toMatch(/\bC1\b|\bC2\b/);
});

test("P-04: semana de janeiro: C1 com 2 blocos, C2 como sempre (3 e a tarde se houver tempo)", async ({ page }) => {
  await entrar(page, "2027-01-05T10:00:00", []);
  const n = await gerarEContar(page);
  expect(n.c1).toEqual({ total: 2, contam: 2 });
  expect(n.c2).toEqual({ total: 4, contam: 3 });
});
