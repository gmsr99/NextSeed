// P-47: "Manuais desta semana", as linhas feitas pela app a partir do rumo do
// ano (que páginas ou que lição fazer em cada manual), guardadas com o plano.
import { BookOpen } from "lucide-react";
import type { ManualWeek } from "@/lib/manualWeek";

export default function ManualWeekBox({ children, manualWeek, className = "" }: {
  children: { id: string; name: string }[];
  manualWeek: ManualWeek;
  className?: string;
}) {
  const rows = children.filter((c) => (manualWeek[c.id] ?? []).length > 0);
  if (rows.length === 0) return null;
  const names = children.length > 1;
  return (
    <section aria-label="Manuais desta semana" className={`rounded-lg border border-border/60 bg-muted/30 px-4 py-3 text-sm ${className}`}>
      <p className="flex items-center gap-1.5 font-semibold text-foreground">
        <BookOpen className="h-4 w-4 text-primary" aria-hidden /> Manuais desta semana
      </p>
      <div className="mt-1.5 space-y-1.5">
        {rows.map((c) => (
          <div key={c.id}>
            {names && <p className="text-xs font-medium text-muted-foreground">{c.name}</p>}
            <ul className="space-y-0.5">
              {manualWeek[c.id].map((line) => <li key={line} className="text-foreground">{line}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
