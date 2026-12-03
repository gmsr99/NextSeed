// P-44 (3 dez): "Ver o dia" no Início mostra cada atividade em detalhe, como no
// guia que segue por email. A descrição guardada já tem tudo, em texto:
//   "<Modo>: Objetivo: … <passos> Para explicar: … | Portefólio: …"
// ou, na leitura, um JSON com o episódio. Aqui separa-se em partes para mostrar.
import { splitMode, type BlockMode } from "./familyWeek";
import { splitPortfolio } from "./portfolioHints";

export interface ActivityDetail {
  mode: BlockMode | null;
  objective: string;
  steps: string;
  explain: string;
  portfolio: string;
  /** Leitura em episódios */
  reading?: { text: string; question: string; discussion: string };
}

const MODE_LABEL: Record<BlockMode, string> = {
  juntos: "Em conjunto",
  adulto: "Com o adulto",
  sozinho: "Sozinho(a)",
};
export const modeLabel = (m: BlockMode | null) => (m ? MODE_LABEL[m] : "");

const OBJECTIVE_RE = /^\s*Objetivo:\s*([^.!?]*[.!?]?)\s*/i;
const EXPLAIN_RE = /\s*Para explicar:\s*/i;

export function activityDetail(raw: string | null | undefined): ActivityDetail {
  const description = (raw ?? "").trim();
  const empty: ActivityDetail = { mode: null, objective: "", steps: "", explain: "", portfolio: "" };
  if (!description) return empty;

  if (description.startsWith("{")) {
    try {
      const j = JSON.parse(description) as Record<string, unknown>;
      const s = (k: string) => (typeof j[k] === "string" ? (j[k] as string).trim() : "");
      return { ...empty, reading: { text: s("episode_text") || s("text"), question: s("comprehension_question"), discussion: s("discussion_prompt") } };
    } catch {
      return { ...empty, steps: description };
    }
  }

  const { text: withoutHint, hint } = splitPortfolio(description);
  const { mode, text } = splitMode(withoutHint);
  let rest = text.trim();
  let objective = "";
  const o = rest.match(OBJECTIVE_RE);
  if (o) {
    objective = o[1].trim();
    rest = rest.slice(o[0].length);
  }
  let explain = "";
  const e = rest.match(EXPLAIN_RE);
  if (e && e.index !== undefined) {
    explain = rest.slice(e.index + e[0].length).trim();
    rest = rest.slice(0, e.index);
  }
  return { mode, objective, steps: rest.trim(), explain, portfolio: hint };
}
