import { test, expect } from "@playwright/test";
import { createFamily, expectNoCrash, loginAs, LOCAL, type TestFamily } from "./familias";

// T-33 · Datas com o relógio controlado (page.clock): mudança de hora,
// passagem de ano, semana de 28 dez a 3 jan, fim de período escolar e 2028
// bissexto. A lógica pura está em src/lib/__tests__/situacoes.test.ts; aqui
// confirma-se que as páginas abrem nessas datas.
test.skip(!LOCAL, "só no CI, com o Supabase local");
test.describe.configure({ mode: "serial" });

let f: TestFamily;
test.beforeAll(async () => { f = await createFamily({ children: [{ year: "2º ano" }, { year: "Pré-escolar" }] }); });
test.afterAll(async () => { await f?.cleanup(); });

const DATES: [string, string][] = [
  ["mudança de hora (domingo, 28 mar 2027, 03:30)", "2027-03-28T03:30:00+01:00"],
  ["passagem de ano (31 dez 2026, 23:59)", "2026-12-31T23:59:00Z"],
  ["semana de 28 dez a 3 jan (sábado, 2 jan 2027)", "2027-01-02T10:00:00Z"],
  ["fim do 1.º período (sexta, 18 dez 2026)", "2026-12-18T16:00:00Z"],
  ["2028 bissexto (29 fev 2028)", "2028-02-29T09:00:00Z"],
];

for (const [nome, iso] of DATES) {
  test(`${nome}: Início, Planeador e Rumo do ano abrem`, async ({ page }) => {
    // Com o relógio do browser meses à frente, a sessão parecia logo caducada e o
    // browser renovava-a sem parar (429). A validade passa a contar a partir do
    // relógio do teste (sem "expires_at" absoluto); o servidor continua a
    // validar o token pela hora real.
    await page.route("**/auth/v1/token**", async (route) => {
      const res = await route.fetch();
      const body = await res.json().catch(() => null);
      if (body && typeof body === "object") delete (body as Record<string, unknown>).expires_at;
      await route.fulfill({ response: res, json: body });
    });
    await page.clock.setFixedTime(new Date(iso));
    await loginAs(page, f);
    for (const p of ["/", "/weekly-planner", "/roteiro-anual"]) {
      // com o relógio parado, a rede pode nunca "acalmar": espera pela página
      await page.goto(p, { waitUntil: "domcontentloaded" });
      await page.locator("main, [role=main], h1").first().waitFor({ timeout: 30_000 });
      await page.waitForTimeout(1500);
      await expectNoCrash(page);
    }
    // nada mostra "NaN" nem "Invalid Date"
    await expect(page.getByText(/NaN|Invalid Date/)).toHaveCount(0);
  });
}
