import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { fetchAll, isServiceCaller, forumLine } from "./lib.ts";
import { nexseedRecipients, spacesByUser, type MemberForEmail, type SpacesRow } from "../_shared/spaces.ts";
import { withCors } from "../_shared/cors.ts";

// Lembrete de domingo (DASH fase 5, P-26; migração 033).
// Chamado pelo pg_cron ao domingo às 19h e 20h UTC. Só envia quando em Lisboa
// são 20h, uma vez por família e semana, num só email para o responsável e os
// membros da família que usam a NexSeed (I-45, revisão de 5 dez), se:
//   - a família não desligou o lembrete (family_notification_prefs);
//   - ainda não há plano para a semana que começa amanhã;
//   - a semana que vem não é pausa (calendário da família, ou as férias
//     habituais do Natal e do verão quando não há calendário);
//   - tem o arranque feito e pelo menos uma criança;
//   - alguém da família com email usa a NexSeed (quem escolheu só a
//     Financinhas não recebe; ninguém → não envia, motivo "só Financinhas").
// Não envia nada sobre as crianças: nem nomes, nem conteúdos.
// verify_jwt=true; além disso, só aceita uma chave de serviço (o pedido do cron; ver lib.ts).

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const FROM_EMAIL = Deno.env.get("FROM_EMAIL") ?? "geral@nexseed.pt";
const SITE_URL = Deno.env.get("SITE_URL") ?? "https://nexseed.pt";
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function lisbonNow(): { weekday: string; hour: number; date: string } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Europe/Lisbon", weekday: "short", hour: "2-digit", hourCycle: "h23",
      year: "numeric", month: "2-digit", day: "2-digit",
    }).formatToParts(new Date()).map((p) => [p.type, p.value]),
  );
  return { weekday: parts.weekday, hour: Number(parts.hour), date: `${parts.year}-${parts.month}-${parts.day}` };
}

function addDaysIso(iso: string, n: number): string {
  const d = new Date(`${iso}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

type Break = { from: string; to: string };
type Calendar = { year_start: string; year_end: string; breaks: Break[] | null } | null;

/** A semana que começa nesta segunda é de pausa? */
function isPause(monday: string, cal: Calendar): boolean {
  const friday = addDaysIso(monday, 4);
  if (cal) {
    if (friday < cal.year_start || monday > cal.year_end) return true;
    // pausa se pelo menos 3 dos 5 dias estão numa pausa (como no rumo)
    let off = 0;
    for (let i = 0; i < 5; i++) {
      const d = addDaysIso(monday, i);
      if ((cal.breaks ?? []).some((b) => d >= b.from && d <= b.to)) off++;
    }
    return off >= 3;
  }
  const md = monday.slice(5);
  // Sem calendário próprio: férias do Natal e do verão do calendário escolar
  return md >= "12-20" || md <= "01-02" || (md >= "06-29" && md <= "09-07");
}

const html = (forum = "") => `
  <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#1f2937;">
    <h1 style="color:#2D4A2D;font-size:22px;">NexSeed 🌱</h1>
    <p>A semana que vem já tem rumo.</p>
    <p>Quando tiverem dois minutos, geramos o plano juntos: a NexSeed parte do que o rumo traz e do que ficou desta semana.</p>
    <div style="margin:28px 0;">
      <a href="${SITE_URL}/weekly-planner"
        style="background:#2D4A2D;color:#fff;padding:12px 24px;border-radius:8px;text-decoration:none;font-weight:600;font-size:15px;">
        Preparar a semana
      </a>
    </div>
    ${forum}
    <p style="color:#6B7280;font-size:13px;">Se esta semana for de descanso, não precisam de fazer nada.</p>
    <hr style="border:none;border-top:1px solid #E5E7EB;margin:24px 0;" />
    <p style="color:#9CA3AF;font-size:12px;">
      Recebem este lembrete ao domingo, só quando a semana seguinte ainda não tem plano.
      Podem desligá-lo em <a href="${SITE_URL}/settings" style="color:#6B7280;">Definições</a>.
    </p>
  </div>`;

/** Envia e devolve 200, o código do erro, ou 0 se a rede falhou. Espera e repete no limite de envios. */
async function sendEmail(to: string[], body: string): Promise<number> {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Authorization": `Bearer ${RESEND_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: FROM_EMAIL, to, subject: "A semana que vem já tem rumo 🌱", html: body }),
      });
      await res.body?.cancel();
      if (res.ok) return 200;
      if (res.status !== 429 || attempt >= 2) return res.status;
    } catch {
      return 0;
    }
    await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
  }
}

serve(withCors(async (req) => {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!(await isServiceCaller(token, SERVICE_KEY, Deno.env.get("SUPABASE_URL")!))) return json({ error: "Unauthorized" }, 401);

  const now = lisbonNow();
  // ?teste=<family_id>: envia já, só para essa família (para experimentar),
  // sem contar como o lembrete desta semana
  const onlyFamily = new URL(req.url).searchParams.get("teste");
  if (!onlyFamily && (now.weekday !== "Sun" || now.hour !== 20)) return json({ ok: true, skipped: "fora de horas", now });

  const idx = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(now.weekday);
  const nextMonday = addDaysIso(now.date, 7 - idx);
  const admin = createClient(Deno.env.get("SUPABASE_URL")!, SERVICE_KEY);

  const load = () =>
    Promise.all([
      fetchAll((a, b) => admin.from("families").select("*").order("id").range(a, b)),
      fetchAll((a, b) => admin.from("family_notification_prefs").select("family_id, sunday_reminder").order("family_id").range(a, b)),
      fetchAll((a, b) => admin.from("weekly_plans").select("family_id").eq("week_start", nextMonday).order("id").range(a, b)),
      fetchAll((a, b) => admin.from("sunday_reminders_sent").select("family_id").eq("week_start", nextMonday).order("family_id").range(a, b)),
      fetchAll((a, b) => admin.from("family_calendars").select("family_id, year_start, year_end, breaks").order("family_id").range(a, b)),
      fetchAll((a, b) => admin.from("children").select("family_id").order("id").range(a, b)),
      fetchAll((a, b) => admin.from("family_members").select("family_id, user_id, email").not("email", "is", null).order("id").range(a, b)),
    ]);
  let rows: Awaited<ReturnType<typeof load>>;
  try {
    rows = await load();
  } catch (e) {
    // Sem todos os dados não se envia a ninguém
    console.error("lembrete de domingo: leitura falhou", (e as Error).message);
    return json({ error: "leitura falhou" }, 500);
  }
  const [families, prefs, plans, sent, calendars, kids, memberRows] = rows;
  // Escolhas de espaço (I-45). Se a leitura falhar (ex.: antes da migração
  // 047), todos contam como NexSeed, como era.
  let spacesRows: SpacesRow[] = [];
  try {
    spacesRows = await fetchAll((a, b) => admin.from("user_spaces").select("user_id, spaces").order("user_id").range(a, b)) as SpacesRow[];
  } catch (e) {
    console.error("lembrete de domingo: espaços não lidos", (e as Error).message);
  }
  const byUser = spacesByUser(spacesRows);

  const off = new Set(prefs.filter((p) => p.sunday_reminder === false).map((p) => p.family_id));
  const planned = new Set(plans.map((p) => p.family_id));
  const already = new Set(sent.map((s) => s.family_id));
  const withKids = new Set(kids.map((k) => k.family_id));
  const calBy = new Map(calendars.map((c) => [c.family_id, c as Calendar]));
  const membersBy = new Map<string, MemberForEmail[]>();
  for (const m of memberRows) membersBy.set(m.family_id, [...(membersBy.get(m.family_id) ?? []), m as MemberForEmail]);

  const results: { family: string; result: string }[] = [];
  for (const f of families) {
    if (onlyFamily && f.id !== onlyFamily) continue;
    const rcpt = nexseedRecipients(f, membersBy.get(f.id) ?? [], byUser);
    const skip =
      !rcpt.anyEmail ? "sem email"
      : !f.onboarding_completed_at ? "arranque por fazer"
      : !withKids.has(f.id) ? "sem crianças"
      : rcpt.to.length === 0 ? "só Financinhas"
      : off.has(f.id) ? "desligado"
      : planned.has(f.id) ? "já tem plano"
      : !onlyFamily && already.has(f.id) ? "já enviado"
      : isPause(nextMonday, calBy.get(f.id) ?? null) ? "pausa"
      : null;
    if (skip) { results.push({ family: f.id, result: skip }); continue; }

    // Regista antes de enviar: se o cron correr duas vezes, a segunda falha aqui
    if (!onlyFamily) {
      const { error: logErr } = await admin.from("sunday_reminders_sent").insert({ family_id: f.id, week_start: nextMonday });
      if (logErr) { results.push({ family: f.id, result: "já enviado" }); continue; }
    }

    // I-47 fase B: novidades do Fórum do responsável (0 com o Fórum fechado, salvo a equipa)
    let forumN = 0;
    try {
      const { data } = await admin.rpc("forum_unread_count_for", { p_user: f.user_id });
      forumN = typeof data === "number" ? data : 0;
    } catch { /* sem a migração 054: sem linha */ }
    const status = await sendEmail(rcpt.to, html(forumLine(forumN, SITE_URL)));
    if (status !== 200) {
      if (!onlyFamily) await admin.from("sunday_reminders_sent").delete().eq("family_id", f.id).eq("week_start", nextMonday);
      results.push({ family: f.id, result: `erro ${status || "de rede"}` });
    } else {
      results.push({ family: f.id, result: `enviado (${rcpt.to.length})` });
    }
  }
  // Motivos no registo da função (só ids de família e contagens, nunca emails)
  console.log("lembrete de domingo", nextMonday, JSON.stringify(results));
  return json({ ok: true, week_start: nextMonday, results });
}));
