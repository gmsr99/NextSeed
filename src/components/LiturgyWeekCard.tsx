// Tradição da família (I-08): o tempo litúrgico da semana no Planeador.
// Só aparece a quem tem a tradição ligada.
import { Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { WeekLiturgy } from "@/lib/tradicao/week";
import type { WeekCatechism } from "@/lib/tradicao/catechism";

export default function LiturgyWeekCard({ liturgy, catechism = null }: { liturgy: WeekLiturgy | null; catechism?: WeekCatechism | null }) {
  if (!liturgy) return null;
  return (
    <Card className="border-border/60">
      <CardContent className="flex gap-3 p-4">
        <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-medium text-foreground">Esta semana na liturgia: {liturgy.label}</p>
          {liturgy.antiphon && <p className="text-xs text-muted-foreground">Antífona do tempo: {liturgy.antiphon}</p>}
          {liturgy.celebrations.length > 0 ? (
            <ul className="text-xs text-muted-foreground space-y-0.5">
              {liturgy.celebrations.map((c) => (
                <li key={c.day + c.name}>
                  <span className="text-foreground">{c.day} · {c.name}.</span>{" "}
                  {c.revisto ? c.desafio : <span className="italic">Por confirmar.</span>}
                </li>
              ))}
            </ul>
          ) : null}
          {liturgy.hasUnreviewed && (
            <p className="text-xs text-muted-foreground">
              As celebrações ainda estão a ser confirmadas por famílias que vivem a tradição. Se virem algum erro, digam-nos
              em Ajuda › Falar connosco.
            </p>
          )}
          {catechism && (
            <div className="pt-1">
              <p className="text-sm font-medium text-foreground">
                Catecismo da semana: {catechism.label}
                <span className="font-normal text-muted-foreground"> · {catechism.index} de {catechism.total}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                {catechism.stages.map((st) => `${st.day}: ${st.stage.toLowerCase()}`).join(" · ")}. A resposta está no vosso livro.
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
