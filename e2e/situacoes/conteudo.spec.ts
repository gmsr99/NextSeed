import { test, expect, type Page } from "@playwright/test";

// T-33 · Conteúdo no browser real (Chromium, WebKit e Firefox nos projetos da
// matriz): fotos grandes e HEIC, EXIF fora, e o número de páginas dos PDFs.
// Não precisa de base de dados: corre os módulos verdadeiros pelo Vite.
test.skip(!!process.env.E2E_BASE_URL, "precisa do servidor local (Vite)");

type H = {
  photo: (w: number, h: number) => Promise<{ before: number; after: number; type: string; width: number; height: number; exif: boolean; gps: boolean }>;
  heic: () => Promise<{ ok: boolean; name: string; size: number }>;
  weekSheet: (years: string[], names?: string[]) => Promise<number>;
  report: (n: number, compact: boolean) => Promise<number>;
  portfolio: (n: number, compact: boolean) => Promise<number>;
};

async function harness(page: Page) {
  await page.goto("/login");
  await page.evaluate(() => import("/e2e/situacoes/harness.tsx"));
  await page.waitForFunction(() => !!(window as unknown as { __situacoes?: unknown }).__situacoes);
}
const call = <K extends keyof H>(page: Page, k: K, ...args: Parameters<H[K]>) =>
  page.evaluate(([k, args]) => ((window as unknown as { __situacoes: H }).__situacoes[k as keyof H] as (...a: unknown[]) => unknown)(...(args as unknown[])), [k, args] as const) as ReturnType<H[K]>;

test("foto grande (4000×3000, com GPS): fica com ≤1600 px, mais pequena e sem EXIF", async ({ page }) => {
  await harness(page);
  const r = await call(page, "photo", 4000, 3000);
  expect(r.type).toBe("image/jpeg");
  expect(Math.max(r.width, r.height)).toBeLessThanOrEqual(1600);
  expect(r.after).toBeLessThan(r.before);
  expect(r.exif).toBe(false);
  expect(r.gps).toBe(false);
});

test("foto em HEIC que o browser não lê: não rebenta e segue", async ({ page }) => {
  await harness(page);
  const r = await call(page, "heic");
  expect(r.ok).toBe(true);
  expect(r.size).toBeGreaterThan(0);
});

test("PDF da folha da semana: o número de páginas certo (1 criança e 4 crianças) e com acentos e emoji", async ({ page }) => {
  test.setTimeout(180_000);
  await harness(page);
  expect(await call(page, "weekSheet", ["2º ano"])).toBe(PAGES_1);
  expect(await call(page, "weekSheet", ["1º ano", "2º ano", "3º ano", "4º ano"], ["Inês 🌻", "João", "Mª d'Ávila", "C4"])).toBe(PAGES_4);
});

test("R-07: relatório e portefólio compactos para imprimir têm muito menos páginas", async ({ page }) => {
  test.setTimeout(180_000);
  await harness(page);
  const r = { full: await call(page, "report", 30, false), compact: await call(page, "report", 30, true) };
  const p = { full: await call(page, "portfolio", 30, false), compact: await call(page, "portfolio", 30, true) };
  console.log("páginas (30 registos)", JSON.stringify({ relatorio: r, portefolio: p }));
  expect(r.compact).toBe(REPORT_COMPACT_30);
  expect(p.compact).toBe(PORTFOLIO_COMPACT_30);
  expect(r.compact).toBeLessThan(r.full);
  expect(p.compact).toBeLessThan(p.full);
});

// Valores medidos a 11 dez 2026 (Chromium); se mudarem, o layout mudou.
const PAGES_1 = Number(process.env.T33_PAGES_1 ?? 1);
const PAGES_4 = Number(process.env.T33_PAGES_4 ?? 2);
// R-07, 30 registos (medido a 13 dez 2026): relatório 5 → 2 páginas, portefólio 7 → 3
const REPORT_COMPACT_30 = Number(process.env.T33_REPORT_COMPACT_30 ?? 2);
const PORTFOLIO_COMPACT_30 = Number(process.env.T33_PORTFOLIO_COMPACT_30 ?? 3);
