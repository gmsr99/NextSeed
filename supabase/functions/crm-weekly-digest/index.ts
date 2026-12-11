import { createClient } from "npm:@supabase/supabase-js@2";
import { withCors } from "../_shared/cors.ts";
import { createRateLimiter } from "../_shared/rateLimit.ts";
import { isServiceCaller } from "../send-sunday-reminder/lib.ts";
import { digestHtml, digestText, isFirstWeekOfQuarter, type DigestData } from "../_shared/crmDigest.ts";

// I-56 · Boletim de segunda do CRM. verify_jwt=true.
// - Cron (chave de serviço): corre às 07:00 e às 08:00 UTC de segunda e só
//   envia quando em Lisboa são 08:00; uma vez por semana (crm_digest_claim).
// - Modo de teste: ?teste=1 com o JWT de um team_admin envia já, só para a
//   caixa de quem chamou, sem marcar a semana.
// Só para os emails dos team_admins (lidos no servidor). Sem dados de famílias.

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") ?? "geral@nexseed.pt";
const SITE_URL = Deno.env.get("SITE_URL") ?? "https://nexseed.pt";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const URL_ = Deno.env.get("SUPABASE_URL")!;
const limiter = createRateLimiter(3, 60_000);

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function lisbon(): { weekday: string; hour: number; date: string } {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Lisbon", weekday: "short", hour: "2-digit", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { weekday: p.weekday, hour: Number(p.hour), date: `${p.year}-${p.month}-${p.day}` };
}
const addDays = (iso: string, n: number) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

Deno.serve(withCors(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: { "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" } });
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  const teste = new URL(req.url).searchParams.get("teste") === "1";
  const admin = createClient(URL_, SERVICE_KEY);
  const now = lisbon();
  let only: string | null = null;

  if (teste) {
    const userClient = createClient(URL_, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user?.email) return json({ error: "Sessão inválida" }, 401);
    if (!limiter.take(user.id)) return json({ error: "Muitos pedidos seguidos." }, 429);
    const { data: isTeam } = await userClient.rpc("is_team_admin");
    if (!isTeam) return json({ error: "Sem permissão" }, 403);
    only = user.email;
  } else {
    if (!(await isServiceCaller(token, SERVICE_KEY, URL_))) return json({ error: "Unauthorized" }, 401);
    if (now.weekday !== "Mon" || now.hour !== 8) return json({ ok: true, skipped: "fora de horas" });
  }

  const idx = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(now.weekday);
  const monday = addDays(now.date, -idx);
  const sunday = addDays(monday, 6);

  try {
    const [tasks, opps, codes] = await Promise.all([
      admin.from("crm_tasks").select("o_que, prazo, opp:crm_opportunities(org:crm_organizations(nome, nao_contactar_em))")
        .is("feita_em", null).is("cancelada_em", null).lte("prazo", sunday).order("prazo").limit(500),
      admin.from("crm_opportunities").select("fase, voltar_em, atualizado_em, org:crm_organizations(nome, nao_contactar_em)").neq("fase", "nao_avancar").limit(2000),
      admin.from("referral_codes").select("id, crm_org_id, org:crm_organizations(nome)").not("crm_org_id", "is", null),
    ]);
    if (tasks.error || opps.error || codes.error) throw new Error("leitura");
    type T = { o_que: string; prazo: string; opp: { org: { nome: string; nao_contactar_em: string | null } | null } | null };
    type O = { fase: string; voltar_em: string | null; atualizado_em: string; org: { nome: string; nao_contactar_em: string | null } | null };
    const ts = (tasks.data as unknown as T[]).filter((t) => !t.opp?.org?.nao_contactar_em);
    const os = (opps.data as unknown as O[]).filter((o) => !o.org?.nao_contactar_em);
    const ids = (codes.data ?? []).map((c: { id: string }) => c.id);
    // famílias trazidas na última semana, por organização (só números)
    const parceiros: DigestData["parceiros"] = [];
    if (ids.length) {
      // a função de agregados exige equipa: corre com a service role numa leitura própria
      const { data: fams } = await admin.from("families").select("id, signup_source").gte("created_at", addDays(monday, -7)).lt("created_at", monday).not("signup_source", "is", null);
      const { data: rc } = await admin.from("referral_codes").select("code, org:crm_organizations(nome)").in("id", ids);
      const orgByCode = new Map(((rc ?? []) as unknown as { code: string; org: { nome: string } | null }[]).map((r) => [r.code, r.org?.nome ?? "—"]));
      const famIds = (fams ?? []).map((f: { id: string }) => f.id);
      // ativação = 1.º plano com atividades
      const active = new Set<string>();
      if (famIds.length) {
        const { data: plans } = await admin.from("weekly_plans").select("family_id, weekly_plan_items(count)").in("family_id", famIds);
        for (const p of (plans ?? []) as { family_id: string; weekly_plan_items: { count: number }[] }[]) if ((p.weekly_plan_items?.[0]?.count ?? 0) > 0) active.add(p.family_id);
      }
      const counts = new Map<string, { registos: number; ativacoes: number }>();
      for (const f of (fams ?? []) as { id: string; signup_source: string }[]) {
        const o = orgByCode.get(f.signup_source); if (!o) continue;
        const c = counts.get(o) ?? { registos: 0, ativacoes: 0 };
        c.registos++; if (active.has(f.id)) c.ativacoes++;
        counts.set(o, c);
      }
      for (const [org, c] of counts) parceiros.push({ org, ...c });
    }
    let revisao: number | null = null;
    if (isFirstWeekOfQuarter(monday)) {
      const lim = new Date(); lim.setMonth(lim.getMonth() - 24);
      const { count } = await admin.from("crm_people").select("id", { count: "exact", head: true }).is("nao_contactar_em", null).lt("ultimo_contacto_em", lim.toISOString());
      revisao = count ?? 0;
    }
    const d: DigestData = {
      semana: monday,
      semana_tarefas: ts.filter((t) => t.prazo >= now.date).map((t) => ({ org: t.opp?.org?.nome ?? "—", o_que: t.o_que, prazo: t.prazo })),
      atrasadas: ts.filter((t) => t.prazo < now.date).map((t) => ({ org: t.opp?.org?.nome ?? "—", o_que: t.o_que, prazo: t.prazo })),
      pausas: os.filter((o) => o.fase === "em_pausa" && o.voltar_em && o.voltar_em <= sunday).map((o) => ({ org: o.org?.nome ?? "—", fase: o.fase, voltar_em: o.voltar_em })),
      arrefecer: os.filter((o) => (o.fase === "ativa" && o.atualizado_em.slice(0, 10) < addDays(now.date, -42)) || (o.fase === "em_conversa" && o.atualizado_em.slice(0, 10) < addDays(now.date, -28)))
        .map((o) => ({ org: o.org?.nome ?? "—", fase: o.fase })),
      parceiros, revisao,
    };

    let to: string[];
    if (only) to = [only];
    else {
      const { data: claimed, error: claimErr } = await admin.rpc("crm_digest_claim", { p_semana: monday });
      if (claimErr) throw new Error("reserva");
      if (!claimed) return json({ ok: true, skipped: "já enviado" });
      const { data: team } = await admin.from("team_admins").select("user_id");
      to = [];
      for (const t of team ?? []) {
        const { data: u } = await admin.auth.admin.getUserById((t as { user_id: string }).user_id);
        if (u?.user?.email) to.push(u.user.email);
      }
    }
    if (!to.length || !RESEND_API_KEY) return json({ ok: true, skipped: "sem destinatários" });
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: `NexSeed <${FROM_EMAIL}>`, to, subject: `CRM · semana de ${monday}`, text: digestText(d), html: digestHtml(d, SITE_URL) }),
    });
    await res.body?.cancel();
    if (!res.ok) { console.error("crm-weekly-digest: Resend", res.status); return json({ error: "O email não saiu." }, 502); }
    return json({ ok: true, enviados: to.length, teste });
  } catch {
    console.error("crm-weekly-digest: erro");
    return json({ error: "Não foi possível preparar o boletim." }, 500);
  }
}));
