import { test, expect } from "@playwright/test";
import { createFamily, expectNoCrash, loginAs, LOCAL, type FamilySpec, type TestFamily } from "./familias";

// T-33 · Tipos de família e pessoas (docs/TESTES_MATRIZ.md). Cada teste cria a
// sua família fictícia no Supabase LOCAL e apaga-a no fim.
test.skip(!LOCAL, "só no CI, com o Supabase local");

const PAGES = ["/", "/weekly-planner", "/activities", "/portfolio", "/roteiro-anual", "/settings"];

const CASES: [string, FamilySpec][] = [
  ["sem crianças", {}],
  ["1 criança", { children: [{ year: "2º ano" }] }],
  ["4 crianças", { children: [{ year: "1º ano" }, { year: "2º ano" }, { year: "3º ano" }, { year: "4º ano" }] }],
  ["pré-escolar com 4.º ano", { children: [{ year: "Pré-escolar" }, { year: "4º ano" }] }],
  ["5.º e 6.º ano", { children: [{ year: "5º ano" }, { year: "6º ano" }] }],
  ["com a tradição ligada", { children: [{ year: "2º ano" }], tradition: true }],
  ["sem plano e com plano", { children: [{ year: "3º ano" }], plan: true }],
  ["nomes com acentos e emoji", { children: [{ year: "2º ano", name: "Inês 🌻" }, { year: "Pré-escolar", name: "João-Maria d'Ávila" }] }],
];

for (const [nome, spec] of CASES) {
  test(`família ${nome}: as páginas principais abrem sem erro`, async ({ page }) => {
    const f = await createFamily(spec);
    try {
      await loginAs(page, f);
      for (const p of PAGES) {
        await page.goto(p);
        await page.waitForLoadState("networkidle");
        await expectNoCrash(page);
      }
    } finally { await f.cleanup(); }
  });
}

test("família só Financinhas: abre no espaço da Financinhas", async ({ page }) => {
  const f = await createFamily({ children: [{ year: "2º ano" }], spaces: ["financinhas"] });
  try {
    await loginAs(page, f);
    await page.goto("/financinhas");
    await page.waitForLoadState("networkidle");
    await expectNoCrash(page);
    await expect(page).toHaveURL(/\/financinhas/);
  } finally { await f.cleanup(); }
});

test("família com as duas (NexSeed e Financinhas)", async ({ page }) => {
  const f = await createFamily({ children: [{ year: "3º ano" }], spaces: ["nexseed", "financinhas"] });
  try {
    await loginAs(page, f);
    for (const p of ["/", "/financinhas"]) { await page.goto(p); await page.waitForLoadState("networkidle"); await expectNoCrash(page); }
  } finally { await f.cleanup(); }
});

test("família com 500 registos no Diário: o Portefólio abre em menos de 10 s", async ({ page }) => {
  test.setTimeout(240_000);
  let f: TestFamily | null = null;
  try {
    f = await createFamily({ children: [{ year: "2º ano" }, { year: "4º ano" }], activities: 500 });
    await loginAs(page, f);
    const t0 = Date.now();
    await page.goto("/portfolio");
    await expect(page.getByText(/Registo 1 /).first()).toBeVisible({ timeout: 10_000 });
    expect(Date.now() - t0).toBeLessThan(10_000);
    await expectNoCrash(page);
  } finally { await f?.cleanup(); }
});

test("conta a meio do arranque: vai para o arranque e não rebenta", async ({ page }) => {
  const f = await createFamily({ midOnboarding: true });
  try {
    await loginAs(page, f);
    await page.goto("/weekly-planner");
    await expect(page).toHaveURL(/\/onboarding/, { timeout: 15_000 });
    await expectNoCrash(page);
  } finally { await f.cleanup(); }
});
