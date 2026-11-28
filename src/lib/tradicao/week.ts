// O que a semana mostra quando a família tem a Tradição da família ligada.
import { liturgicalWeek, type LiturgicalCalendar } from "./liturgical";
import { weekCelebrations } from "./celebrations";

export interface WeekCelebration {
  day: string;
  name: string;
  /** Revista por quem pratica; se não, mostra-se só o nome, "por confirmar" */
  revisto: boolean;
  /** Só com ficha revista */
  texto?: string;
  desafio?: string;
}

export interface WeekLiturgy {
  /** Ex.: "2.ª semana do Advento" */
  label: string;
  antiphon: string | null;
  celebrations: WeekCelebration[];
  /** Há pelo menos uma celebração por confirmar */
  hasUnreviewed: boolean;
}

export function weekLiturgy(monday: Date, t: { calendar: LiturgicalCalendar; proprio_pt: boolean } | null): WeekLiturgy | null {
  if (!t) return null;
  const lit = liturgicalWeek(monday, t.calendar);
  const celebrations: WeekCelebration[] = weekCelebrations(monday, t.calendar, t.proprio_pt).map((c) => {
    const reviewed = c.revisto && !!c.ficha;
    return {
      day: c.date.toLocaleDateString("pt-PT", { weekday: "long", day: "numeric" }),
      name: c.name,
      revisto: reviewed,
      ...(reviewed ? { texto: c.ficha!.texto, desafio: c.ficha!.desafio } : {}),
    };
  });
  return {
    label: lit.label,
    antiphon: lit.antiphon,
    celebrations,
    hasUnreviewed: celebrations.some((c) => !c.revisto),
  };
}
