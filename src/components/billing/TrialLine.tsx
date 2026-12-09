// I-58 · Linha discreta no Início durante a semana de experiência: "Semana de
// experiência: faltam N dias". Só com a faturação ligada (hoje desligada).
// Nada a vermelho, nada de contagens grandes.
import { Link } from "react-router-dom";
import { useEntitlements } from "@/hooks/useEntitlements";
import { useTrial } from "@/hooks/useTrial";
import { trialDay, trialLineText } from "@/lib/billing/conversion";

export default function TrialLine() {
  const ent = useEntitlements();
  const { trialStart } = useTrial();
  const paid = ent.subscription && ["active", "trialing", "past_due"].includes(ent.subscription.status);
  const day = trialDay(trialStart, new Date());
  if (!ent.billingEnabled || paid || day === null) return null;
  return (
    <p className="text-sm text-muted-foreground" data-testid="experiencia">
      {trialLineText(day)} · <Link to="/planos" className="underline-offset-4 hover:underline">o que traz o plano Família</Link>
    </p>
  );
}
