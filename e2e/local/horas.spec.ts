import { test, expect, type Page } from "@playwright/test";
import { autoDismissOverlays, skipTours } from "../helpers";

// P-17 · Horas do plano, contra o Supabase LOCAL do CI (dados fictícios).
// Família de teste: C1 (2.º ano) e C2 (pré-escolar), sem tempo escolhido.
// A família põe "Matemática às 10:30" em "A nossa semana"; o plano mostra-a
// a essa hora (modo sem horas) e, com as horas ligadas, as horas pela idade.
// O pedido à IA (simulada) é igual com e sem hora fixa. No fim, repõe-se tudo.
test.skip(process.env.E2E_LOCAL !== "1", "só no CI, com o Supabase local");
test.describe.configure({ mode: "serial" });

async function entrar(page: Page, prompts: string[]) {
  await page.route("**/auth/v1/token**", async (route) => {
    const res = await route.fetch();
    const body = await res.json().catch(() => null);
    if (body && typeof body === "object") delete (body as Record<string, unknown>).expires_at;
    await route.fulfill({ response: res, json: body });
  });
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
  await page.clock.setFixedTime(new Date("2027-01-05T10:00:00"));
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(process.env.E2E_FAMILIA_EMAIL!);
  await page.locator("#login-password").fill(process.env.E2E_FAMILIA_PASSWORD!);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
}

async function gerar(page: Page) {
  await semRascunho(page);
  await page.goto("/weekly-planner", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: /Gerar o plano da semana/ }).click();
  await expect(page.locator('[data-tour="plano-preview"]')).toBeVisible({ timeout: 60_000 });
}

/** O texto da hora de uma atividade da C1 à segunda. */
async function horaC1(page: Page, disciplina: string) {
  await page.getByRole("tab", { name: "C1", exact: true }).click();
  const seg = page.getByRole("tabpanel").getByTestId("plano-dia-1");
  return (await seg.locator(`[data-plan-item="${disciplina}"]`).first().getByTestId("hora-atividade").innerText()).trim();
}

/** Tira o rascunho do plano (fica no browser), para o Planeador voltar ao formulário. */
async function semRascunho(page: Page) {
  await page.evaluate(() => {
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const k = localStorage.key(i);
      if (k?.startsWith("nexseed:plano-rascunho:")) localStorage.removeItem(k);
    }
  });
}

async function abrirSemana(page: Page) {
  await semRascunho(page);
  await page.goto("/weekly-planner", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Ajustar a semana" }).click();
  return page.getByRole("dialog", { name: "A nossa semana" });
}

test("P-17: hora fixa grava, aparece no plano e não muda o pedido à IA", async ({ page }) => {
  const prompts: string[] = [];
  await entrar(page, prompts);

  // Antes: sem horas, como hoje
  await gerar(page);
  expect(await horaC1(page, "math")).toBe("cerca de 18 min");

  // Pôr "Matemática às 10:30" em todos os dias
  let semana = await abrirSemana(page);
  const fixas = semana.getByTestId("horas-fixas");
  await expect(fixas.getByRole("combobox", { name: "Atividade com hora fixa" })).toHaveText(/Matemática/);
  await fixas.getByLabel("Hora da atividade", { exact: true }).fill("10:30");
  await fixas.getByRole("button", { name: "Pôr esta hora" }).click();
  await expect(fixas.getByText("Matemática às 10:30")).toBeVisible();
  await semana.getByRole("button", { name: "Guardar" }).click();
  await expect(semana).toBeHidden();

  // Depois de recarregar, a hora fixa continua lá
  await page.reload();
  semana = await abrirSemana(page);
  await expect(semana.getByTestId("horas-fixas").getByText("Matemática às 10:30")).toBeVisible();
  await semana.getByRole("button", { name: "Cancelar" }).click();

  await gerar(page);
  expect(await horaC1(page, "math")).toBe("às 10:30 · cerca de 18 min");
  expect(await horaC1(page, "language")).toBe("cerca de 18 min");
  // O pedido à IA é o mesmo (as horas são só para mostrar)
  expect(prompts).toHaveLength(2);
  expect(prompts[1]).toBe(prompts[0]);

  // Com as horas ligadas: horas pela idade (18 min no 2.º ano)
  semana = await abrirSemana(page);
  await semana.getByRole("switch", { name: "Mostrar horas no horário" }).click();
  await semana.getByRole("button", { name: "Guardar" }).click();
  await expect(semana).toBeHidden();
  await gerar(page);
  expect(await horaC1(page, "language")).toBe("09:45-10:03");
  expect(await horaC1(page, "math")).toBe("10:30-10:48");

  // Repor: sem hora fixa e sem horas
  semana = await abrirSemana(page);
  await semana.getByRole("button", { name: "Tirar Matemática às 10:30" }).click();
  await semana.getByRole("switch", { name: "Mostrar horas no horário" }).click();
  await semana.getByRole("button", { name: "Guardar" }).click();
  await expect(semana).toBeHidden();
  await gerar(page);
  expect(await horaC1(page, "math")).toBe("cerca de 18 min");
});
