import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  plugins: [react()],
  define: {
    __APP_VERSION__: JSON.stringify("test"),
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    // T-33: cobertura mínima na lógica crítica (escalões, datas, gerador do
    // plano e junção com a IA). A RLS cobre-se no db:test (150_matriz_rls).
    // npm run test:coverage (corre no CI).
    coverage: {
      provider: "v8",
      include: ["src/lib/annualPlan.ts", "src/lib/planGenerator.ts", "src/lib/billing/plans.ts", "src/lib/planJoin.ts", "src/lib/manualWeek.ts"],
      reporter: ["text-summary"],
      thresholds: { lines: 90, statements: 90, functions: 90, branches: 85 },
    },
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
});
