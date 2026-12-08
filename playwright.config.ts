import { defineConfig } from "@playwright/test";

// Testes ponta a ponta contra a app local ligada à produção, com a conta de
// demonstração (família fictícia). Credenciais por variáveis de ambiente:
//   E2E_EMAIL, E2E_PASSWORD   (ver e2e/README.md)
// Usa o Chrome instalado no computador (channel "chrome").
// Motor do Safari: E2E_BROWSER=webkit. Neste Mac o WebKit do Playwright não
// clica (8 dez); corre no CI do GitHub (job e2e-webkit, Linux).
// E2E_BASE_URL=https://nexseed.pt testa o site publicado, sem servidor local.
const base = process.env.E2E_BASE_URL;
const webkit = process.env.E2E_BROWSER === "webkit";

export default defineConfig({
  testDir: "e2e",
  timeout: 120_000,
  fullyParallel: false,
  workers: 1,
  // No CI, os erros aparecem também como anotações (públicas, sem login no GitHub)
  reporter: process.env.CI ? [["github"], ["list"]] : [["list"]],
  use: {
    baseURL: base ?? "http://localhost:8137",
    ...(webkit ? { browserName: "webkit" as const } : process.env.CI ? {} : { channel: "chrome" }),
    locale: "pt-PT",
    trace: "retain-on-failure",
  },
  webServer: base ? undefined : {
    command: "npx vite --port 8137 --strictPort",
    url: "http://localhost:8137",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
