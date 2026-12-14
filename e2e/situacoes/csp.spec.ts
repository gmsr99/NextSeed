import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

// T-32/T-33 · A CSP de produção (vercel.json) não pode partir os PDFs (o layout
// do @react-pdf usa WebAssembly) nem as fotos (canvas e blob:). Aplica-se a
// política obrigatória ao documento servido pelo Vite; só se acrescenta o que o
// Vite em desenvolvimento precisa e a produção não tem (script inline do
// React Refresh e o websocket do HMR).
test.skip(!!process.env.E2E_BASE_URL, "precisa do servidor local (Vite)");

type Header = { key: string; value: string };
const vercel = JSON.parse(readFileSync("vercel.json", "utf8")) as { headers: { headers: Header[] }[] };
const headers = vercel.headers.flatMap((h) => h.headers);
const enforced = headers.filter((h) => h.key === "Content-Security-Policy").map((h) => h.value).join("; ");

function forDev(csp: string) {
  return csp
    .replace(/script-src ([^;]*)/, "script-src $1 'unsafe-inline'")
    .replace(/connect-src ([^;]*)/, "connect-src $1 ws://localhost:8137");
}

test("a CSP obrigatória tem a lista completa e deixa fazer PDFs e fotos", async ({ page }) => {
  test.setTimeout(180_000);
  expect(enforced, "CSP obrigatória com default-src").toMatch(/default-src 'self'/);
  expect(enforced).toMatch(/'wasm-unsafe-eval'/);
  expect(headers.some((h) => h.key === "Content-Security-Policy-Report-Only"), "já não há Report-Only").toBe(false);

  const violations: string[] = [];
  page.on("console", (m) => { if (/Content Security Policy|Content-Security-Policy/i.test(m.text())) violations.push(m.text().slice(0, 200)); });
  await page.route("**/*", async (route) => {
    if (route.request().resourceType() !== "document") return route.continue();
    const res = await route.fetch();
    await route.fulfill({ response: res, headers: { ...res.headers(), "content-security-policy": forDev(enforced) } });
  });
  await page.goto("/login");
  await page.evaluate(() => import("/e2e/situacoes/harness.tsx"));
  await page.waitForFunction(() => !!(window as unknown as { __situacoes?: unknown }).__situacoes);
  const pages = await page.evaluate(() => (window as unknown as { __situacoes: { weekSheet: (y: string[]) => Promise<number> } }).__situacoes.weekSheet(["2º ano"]));
  expect(pages).toBeGreaterThanOrEqual(1);
  const photo = await page.evaluate(() => (window as unknown as { __situacoes: { photo: (w: number, h: number) => Promise<{ type: string }> } }).__situacoes.photo(2000, 1500));
  expect(photo.type).toBe("image/jpeg");
  expect(violations, "avisos da CSP").toEqual([]);
});
