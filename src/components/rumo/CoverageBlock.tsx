// P-46 fase 4: cobertura das Aprendizagens Essenciais na vista Áreas, para a
// criança escolhida. Reutiliza o CurriculumCoverageReport (o mesmo de Crianças),
// em modo "só o que já foi tocado". Fechado por omissão: a linha de resumo usa
// os estados que a página já carregou; o relatório só carrega quando o adulto
// toca em "Ver cobertura". Não chama a IA (analyze-curriculum-coverage): a
// cobertura sai dos estados que a família marca.
import { useId, useState } from "react";
import { BookOpenCheck, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import InfoTip from "@/components/InfoTip";
import CurriculumCoverageReport from "@/components/CurriculumCoverageReport";
import type { Child } from "@/lib/types";
import { coverageSummary } from "@/lib/rumo";

export default function CoverageBlock({ child, statuses }: { child: Child; statuses?: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  const regionId = useId();
  return (
    <section aria-labelledby={`${regionId}-t`} className="rounded-xl border bg-card p-4" data-tour="rumo-cobertura">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1 min-w-0">
          <h2 id={`${regionId}-t`} className="flex items-center gap-1.5 font-heading text-base font-semibold text-foreground">
            <BookOpenCheck className="h-4 w-4 text-primary" aria-hidden />
            Cobertura das Aprendizagens Essenciais
            <InfoTip label="Cobertura das Aprendizagens Essenciais">
              Mostra os conteúdos do currículo oficial que já tocaram com esta criança (em progresso ou dominados), por disciplina e período. Sai do que marcam no Rumo do ano e no fecho da semana. É o mesmo relatório da ficha da criança, em Crianças.
            </InfoTip>
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">{coverageSummary(child.name, statuses)}</p>
        </div>
        <Button
          type="button" variant="outline" size="sm" className="gap-1.5 self-start sm:self-center"
          aria-expanded={open} aria-controls={regionId} onClick={() => setOpen((o) => !o)}
        >
          {open ? "Esconder" : "Ver cobertura"}
          <ChevronDown className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
        </Button>
      </div>
      {open && (
        <div id={regionId} className="mt-4 border-t pt-4">
          <CurriculumCoverageReport child={child} touchedOnly />
        </div>
      )}
    </section>
  );
}
