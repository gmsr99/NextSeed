import { test } from "@playwright/test";
import { mkdirSync } from "node:fs";
import { hasCredentials, login, open } from "./helpers";

// I-55 · Capturas de ecrã de todas as páginas, com a conta de demonstração
// (família fictícia). Só corre com UX_CAPTURAS=antes|depois.
//   UX_CAPTURAS=antes npx playwright test e2e/ux-capturas.spec.ts
const fase = process.env.UX_CAPTURAS;
test.skip(!hasCredentials || !fase, "só para gerar as capturas da spec I-55");

export const PAGINAS: [string, string][] = [
  ["inicio", "/"], ["planeador", "/weekly-planner"], ["rumo", "/roteiro-anual"], ["agenda", "/calendar"],
  ["diario", "/activities"], ["portefolio", "/portfolio"], ["relatorios", "/reports"],
  ["projetos", "/projects"], ["ideias-rapidas", "/creative-engine"], ["missoes", "/world-missions"],
  ["semana-da-crianca", "/semana-da-crianca"], ["criancas", "/children"], ["metodologias", "/metodologias"],
  ["extracurriculares", "/extracurricular"], ["literacia-digital", "/digital-literacy"],
  ["para-ti", "/para-ti"], ["forum", "/forum"], ["ajuda", "/ajuda"], ["definicoes", "/settings"],
];

for (const [w, h, tag] of [[375, 812, "375"], [1280, 800, "computador"]] as const) {
  test(`capturas ${tag}`, async ({ page }) => {
    test.setTimeout(600_000);
    const dir = `docs/ux/${fase}/${tag}`;
    mkdirSync(dir, { recursive: true });
    await page.setViewportSize({ width: w, height: h });
    if (fase === "depois") {
      // navegação nova (flag nav_v2): papel de equipa simulado só no browser
      await page.route("**/rest/v1/team_admins*", (route) => {
        const single = (route.request().headers()["accept"] ?? "").includes("vnd.pgrst.object");
        return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(single ? { user_id: "equipa" } : [{ user_id: "equipa" }]) });
      });
    }
    await login(page);
    for (const [nome, path] of PAGINAS) {
      await open(page, path, { tour: true });
      await page.waitForTimeout(1200);
      await page.screenshot({ path: `${dir}/${nome}.jpg`, type: "jpeg", quality: 55, fullPage: false });
    }
  });
}
