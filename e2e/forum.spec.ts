import { test, expect, type Page, type Route } from "@playwright/test";
import { hasCredentials, login, open } from "./helpers";

// I-47 fase A (V-136 a V-138, V-141) e fase B (pesquisa, "Já se falou disto?",
// aviso do nome, Perto de nós, novidades no Início), nos fluxos de UMA conta.
// O Fórum está fechado às famílias e a conta de demonstração não é da equipa
// (nem deve passar a ser). Por isso, aqui o servidor é SIMULADO no browser:
// testa-se o ecrã, não a RLS (essa está em supabase/tests/070 e 120).
// Os fluxos de duas contas ficam para o Elton e a Andrea.
test.skip(!hasCredentials, "sem credenciais da conta de demonstração");

const NOW = new Date().toISOString();
const ME = { user_id: "eu", display_name: "Equipa teste", municipality_code: null, about: null, rules_accepted_at: NOW };
const TOPICS = [
  { id: "11111111-1111-4111-8111-111111111111", space: "estudo", title: "Como dividem o manual de Matemática?", body: "Por semanas.", is_question: true, solved_post_id: null, region: null, municipality_code: null, pinned: false, hidden: false, hidden_reason: null, author_id: "outro", author_left: false, reply_count: 0, created_at: NOW, edited_at: null, last_activity_at: NOW, author: { display_name: "Mãe A", municipality_code: null } },
  { id: "22222222-2222-4222-8222-222222222222", space: "perto", title: "Saída à mata em Leiria", body: "Sábado.", is_question: false, solved_post_id: null, region: "centro", municipality_code: null, pinned: false, hidden: false, hidden_reason: null, author_id: "outro", author_left: false, reply_count: 2, created_at: NOW, edited_at: null, last_activity_at: NOW, author: { display_name: "Pai B", municipality_code: null } },
  { id: "33333333-3333-4333-8333-333333333333", space: "perto", title: "Encontro no Porto", body: "Parque.", is_question: false, solved_post_id: null, region: "norte", municipality_code: null, pinned: false, hidden: false, hidden_reason: null, author_id: "outro", author_left: false, reply_count: 0, created_at: NOW, edited_at: null, last_activity_at: NOW, author: { display_name: "Pai C", municipality_code: null } },
];

const json = (route: Route, body: unknown) => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
const single = (route: Route) => (route.request().headers()["accept"] ?? "").includes("vnd.pgrst.object");

async function simulateForum(page: Page, opts: { profile?: boolean; unread?: number } = {}) {
  await page.route("**/rest/v1/team_admins*", (r) => json(r, single(r) ? { user_id: "equipa" } : [{ user_id: "equipa" }]));
  await page.route("**/rest/v1/rpc/forum_can_use*", (r) => json(r, true));
  await page.route("**/rest/v1/rpc/forum_unread_count*", (r) => json(r, opts.unread ?? 0));
  await page.route("**/rest/v1/rpc/forum_team_ids*", (r) => json(r, []));
  await page.route("**/rest/v1/forum_config*", (r) => json(r, single(r) ? { aberto: false } : [{ aberto: false }]));
  await page.route("**/rest/v1/forum_follows*", (r) => json(r, []));
  await page.route("**/rest/v1/forum_reports*", (r) => json(r, []));
  await page.route("**/rest/v1/forum_profiles*", (r) => {
    if (r.request().method() !== "GET") return json(r, single(r) ? ME : [ME]);
    return json(r, opts.profile === false ? (single(r) ? null : []) : single(r) ? ME : [ME]);
  });
  await page.route("**/rest/v1/forum_topics*", (r) => json(r, single(r) ? TOPICS[0] : TOPICS));
  await page.route("**/rest/v1/rpc/forum_search*", (r) => json(r, [
    { topic_id: TOPICS[0].id, space: "estudo", title: TOPICS[0].title, snippet: "Dividimos o «manual» por semanas", matched_in: "conversa", rank: 0.5, last_activity_at: NOW, total: 1 },
  ]));
  await page.route("**/rest/v1/rpc/forum_similar*", (r) => json(r, [
    { topic_id: TOPICS[0].id, space: "estudo", title: TOPICS[0].title, reply_count: 3, score: 0.6 },
  ]));
  // crianças da família (fictícias), para o aviso do nome
  await page.route("**/rest/v1/children*", (r) => r.request().method() === "GET"
    ? json(r, [{ id: "c1", family_id: "f", name: "Inês", birth_date: "2019-03-01", school_year: "2º ano", interests: [] }])
    : r.continue());
}

test("V-136: equipa vê Comunidade › Fórum no menu; Início mostra as novidades", async ({ page }) => {
  await simulateForum(page, { unread: 2 });
  await login(page);
  await open(page, "/");
  await expect(page.getByTestId("forum-novidades")).toHaveText(/2 conversas com respostas novas no Fórum/);
  await expect(page.getByRole("link", { name: /Fórum/ }).first()).toBeVisible();
});

test("V-137: primeira entrada pede o nome e as regras; sem aceitar não entra", async ({ page }) => {
  await simulateForum(page, { profile: false });
  await login(page);
  await open(page, "/forum");
  await page.getByRole("button", { name: "Começar" }).click();
  const dlg = page.getByRole("dialog");
  await expect(dlg.getByRole("button", { name: "Entrar no Fórum" })).toBeDisabled();
});

test("V-138: lista única com filtros; Perto de nós filtra por região", async ({ page }) => {
  await simulateForum(page);
  await login(page);
  await open(page, "/forum");
  await expect(page.getByText("Como dividem o manual de Matemática?")).toBeVisible();
  await page.getByRole("button", { name: /Por responder/ }).click();
  await expect(page.getByText("Como dividem o manual de Matemática?")).toBeVisible();
  await expect(page.getByText("Saída à mata em Leiria")).toHaveCount(0);
  await page.getByRole("button", { name: /Perto de nós/ }).click();
  await expect(page.getByTestId("forum-perto-filtro")).toBeVisible();
  await expect(page.getByText("Encontro no Porto")).toBeVisible();
  await page.getByRole("combobox", { name: "Região" }).click();
  await page.getByRole("option", { name: "Centro" }).click();
  await expect(page.getByText("Saída à mata em Leiria")).toBeVisible();
  await expect(page.getByText("Encontro no Porto")).toHaveCount(0);
});

test("V-141: Lei e escola abre o guia e 'Conversar sobre isto' cita o ponto", async ({ page }) => {
  await simulateForum(page);
  await login(page);
  await open(page, "/forum?espaco=lei-e-escola&guia=1");
  await expect(page.getByText("Aqui partilhamos experiências.", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: /Conversar sobre isto/ }).first().click();
  await expect(page.getByLabel("Texto")).toHaveValue(/Sobre este ponto do guia/);
});

test("fase B: pesquisa mostra o excerto marcado", async ({ page }) => {
  await simulateForum(page);
  await login(page);
  await open(page, "/forum");
  await page.getByRole("searchbox", { name: "Procurar no Fórum" }).fill("manual");
  await expect(page.getByTestId("forum-resultado")).toHaveCount(1);
  await expect(page.getByTestId("forum-resultado").locator("mark")).toHaveText("manual");
});

test("fase B (telemóvel): 'Já se falou disto?' e o aviso do nome, que troca pela idade", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await simulateForum(page);
  await login(page);
  await open(page, "/forum");
  await page.getByRole("button", { name: "Abrir conversa" }).click();
  const dlg = page.getByRole("dialog");
  await dlg.getByLabel("Título").fill("Como dividem o manual pelo ano?");
  await expect(dlg.getByTestId("forum-semelhantes")).toContainText("Já se falou disto?");
  await expect(dlg.getByRole("button", { name: "Publicar" })).toBeEnabled();
  await dlg.getByLabel("Texto").fill("A Inês não quer fazer as contas. Alguma ideia? 🙏");
  await expect(dlg.getByText("Escreveste o nome de uma criança. Queres trocar pela idade?")).toBeVisible();
  await dlg.getByRole("button", { name: "Trocar pela idade" }).click();
  await expect(dlg.getByLabel("Texto")).toHaveValue(/^A criança de \d+ anos não quer fazer as contas/);
  await expect(dlg.getByText("Escreveste o nome de uma criança.")).toHaveCount(0);
});
