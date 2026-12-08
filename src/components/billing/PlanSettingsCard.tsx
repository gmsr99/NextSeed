// I-04 · Definições › "Plano e pagamento". Com a faturação desligada, só a
// equipa vê o cartão (para testar em modo teste do Stripe).
import { useState } from "react";
import { Link } from "react-router-dom";
import { format, parseISO } from "date-fns";
import { pt } from "date-fns/locale";
import { CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import InfoTip from "@/components/InfoTip";
import { useAuth } from "@/contexts/AuthContext";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { canSeeBilling, useEntitlements } from "@/hooks/useEntitlements";
import { PLAN_LABEL, TIER_LABEL, type Tier } from "@/lib/billing/plans";
import { openPortal } from "@/lib/billing/api";

export default function PlanSettingsCard() {
  const { user, family } = useAuth();
  const team = useIsTeamAdmin();
  const ent = useEntitlements();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (ent.loading || team.isLoading || !canSeeBilling(ent.billingEnabled, team.isAdmin)) return null;
  const isOwner = user?.id === family?.user_id;
  const sub = ent.subscription;
  const paid = sub && ["active", "trialing", "past_due"].includes(sub.status);

  const manage = async () => {
    setBusy(true);
    setError(null);
    const res = await openPortal();
    if ("url" in res) window.location.assign(res.url);
    else { setError(res.error); setBusy(false); }
  };

  return (
    <section className="rounded-2xl border bg-card p-6 space-y-4" aria-labelledby="plano-pagamento">
      <div className="flex items-center gap-2">
        <CreditCard className="h-5 w-5 text-muted-foreground" />
        <h2 id="plano-pagamento" className="text-lg font-semibold">Plano e pagamento</h2>
        <InfoTip label="Plano e pagamento">
          O pagamento é feito no Stripe, fora da NexSeed. Nós não vemos nem guardamos os dados do cartão.
        </InfoTip>
      </div>
      {!ent.billingEnabled && (
        <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          Só a equipa vê este cartão. Os pagamentos ainda não estão ligados: nada é cobrado.
        </p>
      )}
      <div className="text-sm space-y-1">
        {!ent.billingEnabled && !sub && <p>Hoje todas as famílias têm tudo, sem custos.</p>}
        {(ent.billingEnabled || sub) && <p>
          {ent.billingEnabled ? "Plano atual" : "Subscrição de teste"}: <strong>{PLAN_LABEL[paid ? "familia" : "comunidade"]}</strong>
          {paid && sub?.tier ? ` · ${TIER_LABEL[sub.tier as Tier]}` : ""}
          {paid && sub?.interval ? ` · ${sub.interval === "year" ? "anual" : "mensal"}` : ""}
        </p>}
        {paid && sub?.current_period_end && (
          <p className="text-muted-foreground">
            {sub.cancel_at_period_end ? "Termina a " : "Renova a "}
            {format(parseISO(sub.current_period_end), "d 'de' MMMM 'de' yyyy", { locale: pt })}
            {sub.cancel_at_period_end ? ". Depois disso, passam ao Comunidade, com todos os registos." : "."}
          </p>
        )}
        <p className="text-muted-foreground">Cancelas quando quiseres. Os teus registos ficam sempre contigo.</p>
      </div>
      {isOwner ? (
        <div className="flex flex-col sm:flex-row gap-2">
          <Button asChild variant={paid ? "outline" : "default"}>
            <Link to="/planos">Escolher plano</Link>
          </Button>
          {ent.hasCustomer && (
            <Button variant="outline" onClick={manage} disabled={busy}>
              {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Gerir pagamento
            </Button>
          )}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Só o responsável da conta escolhe o plano.</p>
      )}
      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
    </section>
  );
}
