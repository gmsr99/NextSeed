// I-58 · Depois do 1.º plano: convites curtos e opcionais para afinar e
// regenerar, cada um a dizer o que muda no plano. Os manuais nunca são
// obrigatórios para um plano bom. Dispensa-se de vez com "Fechar".
import { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, RefreshCw, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { onboardingV2Enabled } from "@/lib/onboardingV2";
import { track } from "@/lib/analytics";

const KEY = "nexseed:convites-primeiro-plano";

export default function FirstPlanInvites({ onAdjust }: { onAdjust: () => void }) {
  const { user, family } = useAuth();
  const team = useIsTeamAdmin();
  const [closed, setClosed] = useState(() => { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } });
  const recent = !!family?.created_at && Date.now() - new Date(family.created_at).getTime() < 14 * 86_400_000;
  if (closed || !onboardingV2Enabled(team.isAdmin, user?.email) || (!recent && !team.isAdmin)) return null;
  const close = () => { try { localStorage.setItem(KEY, "1"); } catch { /* sem armazenamento */ } setClosed(true); };
  return (
    <section className="relative space-y-3 rounded-2xl border border-primary/30 bg-primary/5 p-4" aria-labelledby="convites-titulo" data-testid="convites-plano">
      <button type="button" onClick={close} aria-label="Fechar" className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
      <h2 id="convites-titulo" className="font-semibold">O vosso primeiro plano está aqui. Querem afinar?</h2>
      <ul className="space-y-2 text-sm">
        <li className="flex flex-wrap items-center gap-2">
          <BookOpen className="h-4 w-4 text-primary" />
          <span className="flex-1">Usam manuais? Juntem um em 2 minutos e regenerem: o plano passa a seguir as páginas do vosso manual.</span>
          <Button size="sm" variant="outline" asChild onClick={() => track("first_plan_invite", { convite: "manual" })}><Link to="/roteiro-anual">Juntar um manual</Link></Button>
        </li>
        <li className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" />
          <span className="flex-1">Ajustar os conteúdos desta semana: escolham o que entra e regenerem.</span>
          <Button size="sm" variant="outline" onClick={() => { track("first_plan_invite", { convite: "ajustar" }); onAdjust(); }}>Ajustar</Button>
        </li>
        <li className="flex items-center gap-2 text-muted-foreground">
          <RefreshCw className="h-4 w-4 text-primary" />
          <span>Uma atividade não serve? Toquem nela e em "Regenerar" para trocar só essa.</span>
        </li>
      </ul>
    </section>
  );
}
