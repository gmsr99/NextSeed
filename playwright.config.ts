import { defineConfig, devices } from "@playwright/test";

// Testes ponta a ponta contra a app local ligada à produção, com a conta de
// demonstração (família fictícia). Credenciais por variáveis de ambiente:
//   E2E_EMAIL, E2E_PASSWORD   (ver e2e/README.md)
// Usa o Chrome instalado no computador (channel "chrome").
// Motor do Safari: E2E_BROWSER=webkit. Neste Mac o WebKit do Playwright não
// clica (8 dez); corre no CI do GitHub (job e2e-webkit, Linux).
// E2E_BASE_URL=https://nexseed.pt testa o site publicado, sem servidor local.
const base = process.env.E2E_BASE_URL;
const webkit = process.env.E2E_BROWSER === "webkit";
// T-33: matriz de browsers e ecrãs (CI noturno, E2E_MATRIX=1). Cada projeto
// corre os testes de situações (e2e/situacoes) e os da equipa (e2e/local).
const matrix = process.env.E2E_MATRIX === "1";
const MATRIX_PROJECTS = [
  // Firefox e WebKit primeiro: o relatório do CI só detalha as primeiras falhas
  { name: "firefox-computador", use: { browserName: "firefox" as const, viewport: { width: 1366, height: 768 } } },
  { name: "webkit-iphone", use: { ...devices["iPhone 13"] } },
  { name: "chromium-375", use: { browserName: "chromium" as const, viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true } },
  { name: "chromium-telemovel-grande", use: { ...devices["Pixel 7"] } },
  { name: "chromium-tablet", use: { browserName: "chromium" as const, viewport: { width: 820, height: 1180 }, hasTouch: true } },
  { name: "chromium-computador", use: { browserName: "chromium" as const, viewport: { width: 1366, height: 768 } } },
  { name: "chromium-pwa", use: { browserName: "chromium" as const, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } }, // a app instalada: e2e/situacoes/familias.ts simula display-mode standalone
];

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
  // e2e/local escreve na mesma base local (Fórum, CRM…): corre uma vez, no computador
  ...(matrix ? { projects: MATRIX_PROJECTS.map((p) => ({ ...p, testMatch: p.name === "chromium-computador" ? /e2e\/(situacoes|local)\/.*\.spec\.ts/ : /e2e\/situacoes\/.*\.spec\.ts/ })) } : {}),
  webServer: base ? undefined : {
    command: "npx vite --port 8137 --strictPort",
    url: "http://localhost:8137",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
