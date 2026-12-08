// I-04 · /planos: os dois planos, o que cada um inclui (da matriz em
// src/lib/billing/plans.ts) e os preços (lidos do Stripe por billing-prices).
// Com a faturação desligada, só a equipa abre esta página.
import { useState } from "react";
import { Navigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Check, Loader2 } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import InfoTip from "@/components/InfoTip";
import { useAuth } from "@/contexts/AuthContext";
import { useChildren } from "@/hooks/useChildren";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { canSeeBilling, useEntitlements } from "@/hooks/useEntitlements";
import {
  COMMUNITY_LIMITS, FEATURE_LABEL, TIER_LABEL, familiaExtras, featuresOf, tierFor, type Feature, type Interval,
} from "@/lib/billing/plans";
import { fetchPrices, formatPrice, openCheckout, priceFor } from "@/lib/billing/api";
import { cn } from "@/lib/utils";

const COMMUNITY_NOTE: Partial<Record<Feature, string>> = {
  plano_experiencia: `${COMMUNITY_LIMITS.plano_experiencia} plano, para conhecerem`,
};

export default function Planos() {
  const { user, family } = useAuth();
  const team = useIsTeamAdmin();
  const ent = useEntitlements();
  const { children } = useChildren();
  const [params] = useSearchParams();
  const [interval, setIntervalChoice] = useState<Interval>("mensal");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const visible = canSeeBilling(ent.billingEnabled, team.isAdmin);
  const prices = useQuery({
    queryKey: ["billing-prices"],
    queryFn: fetchPrices,
    enabled: visible,
    staleTime: 5 * 60_000,
  });

  if (ent.loading || team.isLoading) return <AppLayout><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></AppLayout>;
  if (!visible) return <Navigate to="/" replace />;

  const isOwner = user?.id === family?.user_id;
  const tier = tierFor(children.map((c) => c.school_year));
  const price = priceFor(prices.data?.prices ?? [], tier, interval);
  const paid = ent.subscription && ["active", "trialing", "past_due"].includes(ent.subscription.status);

  const choose = async () => {
    setBusy(true);
    setError(null);
    const res = await openCheckout(interval);
    if ("url" in res) window.location.assign(res.url);
    else { setError(res.error); setBusy(false); }
  };

  return (
    <AppLayout>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-3xl font-heading font-bold">Planos</h1>
          <p className="text-muted-foreground mt-1">
            A comunidade é para todos. O plano Família junta o que poupa tempo na preparação e no registo.
          </p>
        </div>

        {!ent.billingEnabled && (
          <p className="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
            Só a equipa vê esta página. Os pagamentos ainda não estão ligados e os preços vêm do Stripe em modo teste.
          </p>
        )}
        {params.get("pagamento") === "cancelado" && (
          <p className="rounded-lg border px-3 py-2 text-sm" role="status">O pagamento não foi concluído. Nada foi cobrado.</p>
        )}

        <div className="inline-flex rounded-xl border p-1" role="radiogroup" aria-label="Pagamento">
          {(["mensal", "anual"] as Interval[]).map((i) => (
            <button
              key={i}
              role="radio"
              aria-checked={interval === i}
              onClick={() => setIntervalChoice(i)}
              className={cn("rounded-lg px-4 py-1.5 text-sm font-medium transition", interval === i ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground")}
            >
              {i === "mensal" ? "Mensal" : "Anual"}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="rounded-2xl border bg-card p-6 space-y-4" aria-labelledby="plano-comunidade">
            <div>
              <h2 id="plano-comunidade" className="text-xl font-semibold">Comunidade</h2>
              <p className="text-2xl font-bold mt-1">Grátis</p>
            </div>
            <ul className="space-y-2 text-sm">
              {featuresOf("comunidade").map((f) => (
                <li key={f} className="flex gap-2"><Check className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                  <span>{FEATURE_LABEL[f]}{COMMUNITY_NOTE[f] ? ` (${COMMUNITY_NOTE[f]})` : ""}</span>
                </li>
              ))}
            </ul>
            {ent.billingEnabled && !paid && <p className="text-sm text-muted-foreground">É o vosso plano agora.</p>}
          </section>

          <section className="rounded-2xl border-2 border-primary/40 bg-card p-6 space-y-4" aria-labelledby="plano-familia">
            <div>
              <div className="flex items-center gap-1">
                <h2 id="plano-familia" className="text-xl font-semibold">Família</h2>
                <InfoTip label="Como se calcula o preço">
                  O preço depende do número de crianças com perfil: 1, 2, ou 3 ou mais. As crianças do 5.º e do 6.º ano não contam.
                </InfoTip>
              </div>
              <p className="text-sm text-muted-foreground">{TIER_LABEL[tier]}</p>
              <p className="text-2xl font-bold mt-1" aria-live="polite">
                {prices.isLoading ? <Loader2 className="h-5 w-5 animate-spin" />
                  : price ? <>{formatPrice(price.unit_amount, price.currency)}<span className="text-sm font-normal text-muted-foreground"> / {interval === "mensal" ? "mês" : "ano"}</span></>
                  : <span className="text-base font-normal text-muted-foreground">Preço por definir</span>}
              </p>
            </div>
            <p className="text-sm">Tudo o que o Comunidade tem e ainda:</p>
            <ul className="space-y-2 text-sm">
              {familiaExtras().map((f) => (
                <li key={f} className="flex gap-2"><Check className="h-4 w-4 mt-0.5 text-primary shrink-0" /><span>{FEATURE_LABEL[f]}</span></li>
              ))}
            </ul>
            {isOwner ? (
              <Button className="w-full" onClick={choose} disabled={busy || !price || !!paid}>
                {busy && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {paid ? "É o vosso plano" : "Escolher o Família"}
              </Button>
            ) : (
              <p className="text-sm text-muted-foreground">Só o responsável da conta escolhe o plano.</p>
            )}
            {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
          </section>
        </div>

        <p className="text-sm text-muted-foreground">
          Cancelas quando quiseres. Os teus registos ficam sempre contigo. Se cancelarem, passam ao Comunidade no fim do período já pago e continuam a poder exportar tudo.
        </p>
      </div>
    </AppLayout>
  );
}
