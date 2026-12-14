// T-33 · Famílias fictícias criadas e apagadas pelos próprios testes, no
// Supabase LOCAL do CI (scripts/e2e-local/setup.mjs exporta E2E_LOCAL_API e
// E2E_LOCAL_SR). Nunca a produção: recusa qualquer endereço que não seja local.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { autoDismissOverlays, skipTours } from "../helpers";

export const LOCAL = process.env.E2E_LOCAL === "1" && !!process.env.E2E_LOCAL_SR;

function admin(): SupabaseClient {
  const url = process.env.E2E_LOCAL_API!;
  if (!/127\.0\.0\.1|localhost/.test(url)) throw new Error("as famílias fictícias só se criam no Supabase local");
  return createClient(url, process.env.E2E_LOCAL_SR!, { auth: { persistSession: false } });
}

export interface FamilySpec {
  /** anos de cada criança (ex.: ["Pré-escolar", "4º ano"]); nomes ficam C1, C2… */
  children?: { year: string; name?: string }[];
  spaces?: ("nexseed" | "financinhas")[];
  tradition?: boolean;
  /** registos no Diário (atividades) */
  activities?: number;
  /** a meio do arranque (sem onboarding_completed_at) */
  midOnboarding?: boolean;
  /** um plano da semana com atividades */
  plan?: boolean;
}

export interface TestFamily { email: string; password: string; userId: string; familyId: string; cleanup: () => Promise<void> }

export async function createFamily(spec: FamilySpec = {}): Promise<TestFamily> {
  const db = admin();
  const email = `situacao.${Date.now()}.${randomBytes(3).toString("hex")}@exemplo.invalid`;
  const password = randomBytes(18).toString("base64url");
  const { data: u, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !u.user) throw new Error(`criar utilizador: ${error?.message}`);
  const userId = u.user.id;
  const { data: fam } = await db.from("families").select("id").eq("user_id", userId).single();
  const familyId = (fam as { id: string }).id;
  await db.from("families").update({ name: "Família Exemplo", onboarding_completed_at: spec.midOnboarding ? null : new Date().toISOString() }).eq("id", familyId);
  if (spec.spaces?.includes("financinhas")) await db.from("families").update({ financinhas_enabled: true }).eq("id", familyId);
  await db.from("user_spaces").upsert({ user_id: userId, family_id: familyId, spaces: spec.spaces ?? ["nexseed"] }, { onConflict: "user_id" });

  const kids = (spec.children ?? []).map((c, i) => ({
    family_id: familyId, name: c.name ?? `C${i + 1}`, school_year: c.year,
    birth_date: c.year === "Pré-escolar" ? "2021-05-20" : `${2020 - i}-03-10`,
  }));
  const childIds: string[] = [];
  if (kids.length) {
    const { data, error: e } = await db.from("children").insert(kids).select("id");
    if (e) throw new Error(`crianças: ${e.message}`);
    childIds.push(...(data as { id: string }[]).map((c) => c.id));
  }
  if (spec.tradition) {
    await db.from("family_traditions").insert({ family_id: familyId, tradition: "catolica", consent_version: "1.0" });
  }
  if (spec.activities && childIds.length) {
    const rows = Array.from({ length: spec.activities }, (_, i) => ({
      family_id: familyId, child_id: childIds[i % childIds.length], title: `Registo ${i + 1} · leitura com acentos e emoji 🌱`,
      activity_date: new Date(Date.UTC(2026, 8, 15) + (i % 90) * 86_400_000).toISOString().slice(0, 10),
    }));
    for (let i = 0; i < rows.length; i += 200) {
      const { error: e } = await db.from("activities").insert(rows.slice(i, i + 200));
      if (e) throw new Error(`atividades: ${e.message}`);
    }
  }
  if (spec.plan && childIds.length) {
    const monday = new Date(); monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    const { data: p } = await db.from("weekly_plans").insert({ family_id: familyId, week_start: monday.toISOString().slice(0, 10) }).select("id").single();
    await db.from("weekly_plan_items").insert(childIds.flatMap((c) => [1, 2, 3, 4, 5].map((d) => ({
      plan_id: (p as { id: string }).id, child_id: c, day_of_week: d, time_slot: "09:45-10:10", discipline: "language", title: "Ler uma história",
      description: "Objetivo: ouvir e contar uma história.\nComo fazer: leiam juntos e recontem.", materials: ["livro"], sort_order: 1,
    }))));
  }
  return { email, password, userId, familyId, cleanup: async () => { await db.auth.admin.deleteUser(userId); } };
}

/** A app instalada (PWA): o browser diz que está em "display-mode: standalone" */
export async function asInstalledApp(page: Page) {
  await page.addInitScript(() => {
    const m = window.matchMedia.bind(window);
    window.matchMedia = (q: string) => (q.includes("display-mode: standalone")
      ? ({ matches: true, media: q, onchange: null, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return false; } } as unknown as MediaQueryList)
      : m(q));
  });
}

export async function loginAs(page: Page, f: Pick<TestFamily, "email" | "password">) {
  if (test.info().project.name.endsWith("-pwa")) await asInstalledApp(page);
  await skipTours(page);
  await autoDismissOverlays(page);
  await page.goto("/login");
  await page.locator("#login-email").fill(f.email);
  await page.locator("#login-password").fill(f.password);
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  try {
    await expect(page).not.toHaveURL(/\/login/, { timeout: 30_000 });
    // deixa a app acabar o redirecionamento depois do login
    await page.waitForLoadState("load").catch(() => {});
    await page.waitForTimeout(500);
  } catch {
    throw new Error(`login não saiu de ${page.url()}: ${await pageSummary(page)}`);
  }
}

/** Resumo curto do que a página mostra (para a mensagem de erro no CI) */
export async function pageSummary(page: Page): Promise<string> {
  const text = await page.locator("body").innerText({ timeout: 2_000 }).catch(() => "(sem texto)");
  return text.replace(/\s+/g, " ").slice(0, 300);
}

/** Espera pela página (main ou h1); se não aparecer, diz onde estava e o que se via */
export async function waitForPage(page: Page, timeout = 30_000) {
  try {
    await page.locator("main, [role=main], h1").first().waitFor({ timeout });
  } catch {
    throw new Error(`a página não apareceu em ${page.url()}: ${await pageSummary(page)}`);
  }
}

/** A página abriu sem o ecrã de erro da app */
export async function expectNoCrash(page: Page) {
  await expect(page.getByText(/Algo correu mal|Something went wrong/i)).toHaveCount(0);
}

/**
 * Abre uma página. No Firefox e no WebKit, um redirecionamento da própria app
 * (por exemplo, logo a seguir ao login) cancela a navegação do teste
 * ("interrupted", NS_BINDING_ABORTED, NS_ERROR_FAILURE): espera e tenta outra vez.
 */
export async function goTo(page: Page, path: string, waitUntil: "load" | "domcontentloaded" = "load") {
  for (let i = 0; ; i++) {
    try {
      await page.goto(path, { waitUntil });
      break;
    } catch (e) {
      if (/timeout/i.test(String(e))) throw new Error(`goto ${path} sem resposta (${page.url()}): ${await pageSummary(page)}`);
      if (i >= 3 || !/interrupted|NS_BINDING_ABORTED|NS_ERROR_FAILURE/i.test(String(e))) throw e;
      await page.waitForTimeout(700);
    }
  }
  if (waitUntil === "load") await page.waitForLoadState("networkidle").catch(() => {});
}
