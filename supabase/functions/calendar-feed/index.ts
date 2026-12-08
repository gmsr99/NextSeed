import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import { buildFeed, sha256Hex, tokenFromUrl, WINDOW_FUTURE_DAYS, WINDOW_PAST_DAYS } from "../_shared/calendarFeed.ts";
import { createRateLimiter } from "../_shared/rateLimit.ts";

// I-52 · Agenda da família em iCalendar, para a Google Calendar, a Apple e o
// Outlook subscreverem. Um só sentido.
//
// ⚠️ EXCEÇÃO CONSCIENTE ao verify_jwt (CLAUDE.md › Convenções › Edge functions):
// publica-se com --no-verify-jwt porque os calendários não enviam login. O
// acesso é só o token (32 bytes aleatórios) no endereço; na BD está só o hash.
// Token errado, revogado ou de quem saiu da família → 404 genérico. Limites:
// 60 pedidos por hora e por token (BD) e 120 por minuto e por IP (memória).
// Sem cookies; erros sem detalhes; nada de dados nos logs.

const NOT_FOUND = () => new Response("not found", { status: 404, headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" } });
const ipLimiter = createRateLimiter(120, 60_000);

const isoDay = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (d: Date, n: number) => new Date(d.getTime() + n * 86_400_000);

Deno.serve(async (req) => {
  if (req.method !== "GET" && req.method !== "HEAD") return NOT_FOUND();
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "?";
  if (!ipLimiter.take(ip)) return new Response("too many requests", { status: 429, headers: { "Retry-After": "60" } });

  const token = tokenFromUrl(req.url);
  if (!token) return NOT_FOUND();

  const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  try {
    const { data: hit } = await admin.rpc("calendar_feed_hit", { p_hash: await sha256Hex(token) });
    const feed = (hit as { family_id: string; include_study_days: boolean; show_child_names: boolean; limited: boolean }[] | null)?.[0];
    if (!feed) return NOT_FOUND();
    if (feed.limited) return new Response("too many requests", { status: 429, headers: { "Retry-After": "3600" } });

    const now = new Date();
    const from = isoDay(addDays(now, -WINDOW_PAST_DAYS));
    const to = isoDay(addDays(now, WINDOW_FUTURE_DAYS));
    const fam = feed.family_id;

    const [kids, events, extras, cal] = await Promise.all([
      admin.from("children").select("id, name").eq("family_id", fam),
      admin.from("calendar_events")
        .select("id, title, date, start_time, end_time, child_id, community_event_id, created_at")
        .eq("family_id", fam).gte("date", from).lte("date", to).order("date").limit(3000),
      admin.from("extracurricular_activities")
        .select("id, name, child_id, day_of_week, start_time, end_time, is_active, created_at")
        .eq("family_id", fam).eq("is_active", true),
      admin.from("family_calendars").select("breaks, year_end").eq("family_id", fam).maybeSingle(),
    ]);

    // Estado dos eventos da comunidade juntados (cancelado?) e o local público
    const communityIds = [...new Set((events.data ?? []).map((e: { community_event_id: string | null }) => e.community_event_id).filter(Boolean))] as string[];
    const community: Record<string, { status: string; venue: string | null }> = {};
    if (communityIds.length) {
      const { data } = await admin.from("community_events").select("id, status, venue").in("id", communityIds);
      for (const c of (data ?? []) as { id: string; status: string; venue: string | null }[]) community[c.id] = { status: c.status, venue: c.venue };
    }

    // Dias de estudo: dias com atividades nos planos guardados (só com a opção ligada)
    const studyDays: string[] = [];
    if (feed.include_study_days) {
      const { data: plans } = await admin.from("weekly_plans").select("id, week_start")
        .eq("family_id", fam).gte("week_start", isoDay(addDays(now, -WINDOW_PAST_DAYS - 7))).lte("week_start", to);
      const byPlan = new Map(((plans ?? []) as { id: string; week_start: string }[]).map((p) => [p.id, p.week_start]));
      if (byPlan.size) {
        const { data: items } = await admin.from("weekly_plan_items").select("plan_id, day_of_week").in("plan_id", [...byPlan.keys()]).limit(5000);
        for (const it of (items ?? []) as { plan_id: string; day_of_week: number }[]) {
          const ws = byPlan.get(it.plan_id);
          if (!ws || it.day_of_week < 1 || it.day_of_week > 7) continue;
          studyDays.push(isoDay(addDays(new Date(`${ws}T12:00:00Z`), it.day_of_week - 1)));
        }
      }
    }

    const breaks = Array.isArray(cal.data?.breaks) ? (cal.data!.breaks as { from: string; to: string }[]) : [];
    const body = buildFeed({
      familyId: fam,
      now,
      children: (kids.data ?? []) as { id: string; name: string }[],
      events: (events.data ?? []) as never,
      community,
      extracurricular: (extras.data ?? []) as never,
      breaks,
      yearEnd: (cal.data?.year_end as string | undefined) ?? null,
      studyDays,
      showChildNames: feed.show_child_names,
      includeStudyDays: feed.include_study_days,
    });

    return new Response(req.method === "HEAD" ? null : body, {
      status: 200,
      headers: {
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'inline; filename="nexseed-agenda.ics"',
        "Cache-Control": "private, max-age=900",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch {
    console.error("calendar-feed: erro");
    return new Response("unavailable", { status: 503, headers: { "Retry-After": "600" } });
  }
});
