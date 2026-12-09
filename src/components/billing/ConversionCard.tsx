// I-04 (noite 3) · Lembrete calmo do plano Família, nos pontos de conversão.
// Com a faturação desligada (hoje), não aparece. Sempre com "Agora não" e
// sem esconder nada do que a família já registou.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Sprout } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEntitlements } from "@/hooks/useEntitlements";
import { useFamilyCalendar } from "@/hooks/useFamilyCalendar";
import { useTrial } from "@/hooks/useTrial";
import { weeksFor } from "@/lib/annualPlan";
import { CONVERSION_TEXT, conversionFor, dismissKey, type ConversionWhere } from "@/lib/billing/conversion";

const KEY = "nexseed:conversao-dispensada";
const readDismissed = (): Set<string> => {
  try { return new Set(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { return new Set(); }
};

export default function ConversionCard({ where, requestedWeek = null, trialWeek: trialWeekProp, trialStart: trialStartProp }: {
  where: ConversionWhere;
  requestedWeek?: string | null;
  trialWeek?: string | null;
  trialStart?: Date | null;
}) {
  const ent = useEntitlements();
  // I-58: a semana de experiência vem da família (pode vir por props nos testes)
  const trial = useTrial();
  const trialStart = trialStartProp !== undefined ? trialStartProp : trial.trialStart;
  const trialWeek = trialWeekProp !== undefined ? trialWeekProp : trial.trialWeek;
  const { calendar } = useFamilyCalendar();
  const [dismissed, setDismissed] = useState(readDismissed);
  const now = useMemo(() => new Date(), []);
  const paid = ent.subscription && ["active", "trialing", "past_due"].includes(ent.subscription.status) ? "familia" : "comunidade";
  const ctx = {
    billingEnabled: ent.billingEnabled, paidPlan: paid as "familia" | "comunidade", trialStart, now, where,
    requestedWeek, trialWeek, weeks: ent.billingEnabled ? weeksFor(now, calendar) : [], dismissed,
  };
  const trigger = conversionFor(ctx);
  if (!trigger) return null;
  const t = CONVERSION_TEXT[trigger];
  const dismiss = () => {
    const next = new Set(dismissed).add(dismissKey(trigger, ctx));
    try { localStorage.setItem(KEY, JSON.stringify([...next])); } catch { /* sem armazenamento */ }
    setDismissed(next);
  };
  return (
    <section className="rounded-2xl border border-primary/30 bg-primary/5 p-4 space-y-2" aria-labelledby="conversao-titulo" data-testid="conversao">
      <div className="flex items-start gap-3">
        <Sprout className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div className="space-y-2">
          <h2 id="conversao-titulo" className="font-semibold">{t.title}</h2>
          <p className="text-sm text-muted-foreground">{t.body}</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" asChild><Link to="/planos">Ver o plano Família</Link></Button>
            <Button size="sm" variant="ghost" onClick={dismiss}>Agora não</Button>
          </div>
        </div>
      </div>
    </section>
  );
}
