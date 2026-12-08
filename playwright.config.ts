import { defineConfig } from "@playwright/test";

// Testes ponta a ponta contra a app local ligada à produção, com a conta de
// demonstração (família fictícia). Credenciais por variáveis de ambiente:
//   E2E_EMAIL, E2E_PASSWORD   (ver e2e/README.md)
// Usa o Chrome instalado no computador (channel "chrome"). Para o motor do
// Safari: E2E_BROWSER=webkit (depois de `npx playwright install webkit`).
export default defineConfig({
  testDir: "e2e",
  timeout: 120_000,
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:8137",
    ...(process.env.E2E_BROWSER === "webkit" ? { browserName: "webkit" as const } : { channel: "chrome" }),
    locale: "pt-PT",
    trace: "retain-on-failure",
  },
  webServer: {
    command: "npx vite --port 8137 --strictPort",
    url: "http://localhost:8137",
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
