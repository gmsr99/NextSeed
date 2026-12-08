// I-51 · Cartão do programa de arranque no Início: "Como correu este mês?"
// nos últimos 5 dias de cada mês do programa, ou a mensagem do prazo passado
// (uma vez). Fora do programa não aparece. Enquanto carrega, não ocupa espaço.
import { useEffect, useMemo, useState } from "react";
import { MessageCircleHeart } from "lucide-react";
import { Button } from "@/components/ui/button";
import SurveyDialog from "@/components/feedback/SurveyDialog";
import { useAuth } from "@/contexts/AuthContext";
import { useProgram, useSubmitProgramFeedback } from "@/hooks/useProgram";
import { programInstrument } from "@/lib/feedback/instruments";
import { PROGRAM_TEXT, buildAnswers, programCard, validateAnswers, type Round } from "@/lib/programa";

const seenKey = (familyId: string) => `nexseed:programa:prazo-visto:${familyId}`;

function readSeen(familyId: string): Set<number> {
  try {
    const arr = JSON.parse(localStorage.getItem(seenKey(familyId)) ?? "[]");
    return new Set(Array.isArray(arr) ? arr.filter((n) => typeof n === "number") : []);
  } catch {
    return new Set();
  }
}
function markSeen(familyId: string, round: number) {
  try {
    const s = readSeen(familyId);
    s.add(round);
    localStorage.setItem(seenKey(familyId), JSON.stringify([...s]));
  } catch { /* sem armazenamento: volta a mostrar, sem mal */ }
}

export default function ProgramFeedbackCard({ now = new Date() }: { now?: Date }) {
  const { family } = useAuth();
  const { data } = useProgram();
  const submit = useSubmitProgramFeedback();
  const [open, setOpen] = useState<Round | null>(null);
  // A mensagem do prazo mostra-se uma vez: fixa-se ao abrir o Início
  const [seenAtLoad] = useState(() => (family ? readSeen(family.id) : new Set<number>()));
  const [hidden, setHidden] = useState(false);

  const card = useMemo(
    () => (data ? programCard(data.enrollment, data.answered, now, seenAtLoad) : null),
    // now muda a cada render; o cartão só precisa de ser recalculado com os dados
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, seenAtLoad],
  );

  useEffect(() => {
    if (family && card?.kind === "prazo") markSeen(family.id, card.round);
  }, [family, card]);

  const instrument = open ? programInstrument(open) : null;
  const showCard = !!card && !hidden && !!family;
  if (!showCard && !instrument) return null;

  return (
    <>
    {showCard && card && <section
      className="rounded-2xl border border-primary/30 bg-primary/5 p-4 sm:p-5 space-y-2"
      aria-labelledby="programa-titulo"
      data-testid="programa-cartao"
    >
      <div className="flex items-start gap-3">
        <MessageCircleHeart className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div className="space-y-2 min-w-0">
          <h2 id="programa-titulo" className="font-semibold">{PROGRAM_TEXT.title}</h2>
          <p className="text-sm text-muted-foreground">{card.kind === "aberta" ? PROGRAM_TEXT.body : PROGRAM_TEXT.late}</p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" onClick={() => setOpen(card.round)}>{PROGRAM_TEXT.button}</Button>
            {card.kind === "prazo" && (
              <Button size="sm" variant="ghost" onClick={() => setHidden(true)}>Agora não</Button>
            )}
          </div>
        </div>
      </div>
    </section>}
      {instrument && open && (
        <SurveyDialog
          key={open}
          instrument={instrument}
          activeFlags={new Set()}
          onSubmit={async (map) => {
            const answers = buildAnswers(open, map);
            if (!validateAnswers(open, answers)) return "Falta responder a alguma pergunta.";
            return submit.mutateAsync({ round: open, answers });
          }}
          onComplete={() => {
            // Mostra o "Obrigado" um momento e fecha; o cartão desaparece até à ronda seguinte
            setTimeout(() => { setOpen(null); setHidden(true); }, 2500);
          }}
          onDismiss={() => setOpen(null)}
        />
      )}
    </>
  );
}
