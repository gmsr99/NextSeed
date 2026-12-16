// I-29 (versão completa): o jardim das 8 qualidades. Cada missão que a criança
// já faz sozinha (passo 3) ou já ensina (passo 4) é uma planta na qualidade
// dela. Sem números, percentagens nem comparação: um jardim de cada vez.
import { benefitColors, benefitLabels } from "@/lib/worldMissionsContent";
import type { GardenBed } from "@/lib/missionMastery";

export function QualityGarden({ beds, large }: { beds: GardenBed[]; large?: boolean }) {
  return (
    <div className={`grid gap-3 ${large ? "grid-cols-2 md:grid-cols-4" : "grid-cols-2 sm:grid-cols-4"}`} data-testid="jardim">
      {beds.map((bed) => (
        <section
          key={bed.quality}
          aria-label={benefitLabels[bed.quality]}
          className="rounded-2xl border border-amber-900/10 bg-gradient-to-b from-sky-50 to-amber-50 p-3 flex flex-col gap-2 min-w-0"
        >
          <span className={`self-start text-xs px-2.5 py-1 rounded-full font-medium ${benefitColors[bed.quality]}`}>
            {benefitLabels[bed.quality]}
          </span>
          {bed.plants.length === 0 ? (
            <p className={`text-muted-foreground ${large ? "text-sm" : "text-xs"}`}>
              <span aria-hidden className="block text-xl opacity-40">🟫</span>
              Terra pronta para a primeira planta
            </p>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {bed.plants.map((p) => (
                <li key={p.mission.id} className="flex flex-col items-center text-center max-w-[84px]" title={p.mission.name}>
                  <span aria-hidden className={large ? "text-4xl" : "text-2xl"}>{p.level === 4 ? "🌳" : "🌿"}</span>
                  <span className={`leading-tight text-foreground ${large ? "text-xs" : "text-[10px]"}`}>
                    {p.mission.icon} {p.mission.name}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

export function GardenLegend() {
  return (
    <p className="text-xs text-muted-foreground">
      🌿 já faz sem ajuda · 🌳 já ensina alguém
    </p>
  );
}
