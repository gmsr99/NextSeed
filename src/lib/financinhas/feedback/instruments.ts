// Financinhas · inquéritos ao adulto (I-53). SÓ DADOS (D-030): este ficheiro
// não importa nada de fora da Financinhas; quem os mostra é a app que hospeda
// o espaço. Textos exatos do pedido. As chaves e os valores são os que a BD
// valida (fin_feedback_answers_valid, migração 053).

export type FinSurveyId = "I1" | "I2" | "I3" | "I4";

export interface FinSurveyOption { value: string; label: string }

export interface FinSurveyQuestion {
  key: string;
  type: "single_choice" | "free_text";
  text: string;
  options?: FinSurveyOption[];
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  /** Só mostra se a resposta a `questionKey` for uma destas */
  showIf?: { questionKey: string; equalsAny: string[] };
}

export interface FinSurvey {
  id: FinSurveyId;
  title: string;
  /** "corner": cartão leve no canto (20 segundos); "dialog": janela */
  presentation: "corner" | "dialog";
  questions: FinSurveyQuestion[];
}

export const FIN_SURVEY_NOTE = "Não escrevas nomes nem dados das crianças.";
export const FIN_SURVEY_THANKS = "Obrigado. É com isto que melhoramos a Financinhas.";

export const FIN_SURVEYS: Record<FinSurveyId, FinSurvey> = {
  I1: {
    id: "I1",
    title: "Sobre a aula de hoje",
    presentation: "corner",
    questions: [
      { key: "envolvimento", type: "single_choice", required: true, text: "Como ficou a criança durante a aula?",
        options: [{ value: "pouco", label: "Pouco envolvida" }, { value: "foi_indo", label: "Foi indo" }, { value: "muito", label: "Muito envolvida" }] },
      { key: "duracao", type: "single_choice", required: true, text: "A duração foi…",
        options: [{ value: "curta", label: "Curta" }, { value: "certa", label: "Certa" }, { value: "longa", label: "Longa" }] },
      { key: "momento", type: "free_text", maxLength: 300, text: "Um momento desta aula que te ficou? (opcional)" },
    ],
  },
  I2: {
    id: "I2",
    title: "A aula por dar",
    presentation: "dialog",
    questions: [
      { key: "motivo", type: "single_choice", required: true, text: "A aula desta semana ficou por dar? O que aconteceu?",
        options: [
          { value: "tempo", label: "Faltou tempo" },
          { value: "notebooklm", label: "O NotebookLM deu trabalho" },
          { value: "crianca", label: "A criança não estava para isso" },
          { value: "nao_percebi", label: "Não percebi bem o que fazer" },
          { value: "ainda_vamos", label: "Ainda vamos dar" },
          { value: "outra", label: "Outra" },
        ] },
      { key: "outra_texto", type: "free_text", maxLength: 300, text: "O que aconteceu? (opcional)", showIf: { questionKey: "motivo", equalsAny: ["outra"] } },
    ],
  },
  I3: {
    id: "I3",
    title: "Quatro aulas depois",
    presentation: "dialog",
    questions: [
      { key: "papel", type: "single_choice", required: true, text: "Sabes o que te cabe fazer em cada aula? (1 = nada, 5 = sei bem)",
        options: ["1", "2", "3", "4", "5"].map((v) => ({ value: v, label: v })) },
      { key: "notebooklm", type: "single_choice", required: true, text: "Gerar a apresentação no NotebookLM foi…",
        options: [{ value: "facil", label: "Fácil" }, { value: "algum_trabalho", label: "Deu algum trabalho" }, { value: "nao_consegui", label: "Não consegui" }] },
      { key: "dificuldade", type: "single_choice", required: true, text: "Para a idade da criança, as aulas são…",
        options: [{ value: "faceis", label: "Fáceis demais" }, { value: "certas", label: "Certas" }, { value: "dificeis", label: "Difíceis demais" }] },
      { key: "fora", type: "single_choice", required: true, text: "Já viste a criança usar uma ideia das aulas fora delas?",
        options: [{ value: "sim", label: "Sim" }, { value: "ainda_nao", label: "Ainda não" }] },
      { key: "fora_texto", type: "free_text", maxLength: 300, text: "Conta numa frase, sem nomes (opcional)", showIf: { questionKey: "fora", equalsAny: ["sim"] } },
      { key: "mealheiros", type: "single_choice", required: true, text: "Os mealheiros e o ritual da semana…",
        options: [
          { value: "todas", label: "Fazemos todas as semanas" },
          { value: "as_vezes", label: "Às vezes" },
          { value: "ainda_nao", label: "Ainda não começámos" },
          { value: "nao_usamos", label: "Não usamos" },
        ] },
    ],
  },
  I4: {
    id: "I4",
    title: "Depois destas semanas",
    presentation: "dialog",
    questions: [
      { key: "desapontado", type: "single_choice", required: true, text: "Se a Financinhas deixasse de existir amanhã, como te sentirias?",
        options: [{ value: "muito", label: "Muito desapontado" }, { value: "pouco", label: "Um pouco desapontado" }, { value: "indiferente", label: "Indiferente" }] },
      { key: "sozinha", type: "single_choice", required: true, text: "Usavas a Financinhas mesmo sem o resto da NexSeed?",
        options: [{ value: "sim", label: "Sim" }, { value: "talvez", label: "Talvez" }, { value: "nao", label: "Não" }] },
      { key: "falta", type: "free_text", required: true, minLength: 3, maxLength: 1000, text: "O que gostavas que existisse para a idade do teu filho ou filha?" },
      { key: "nivel_errado", type: "free_text", maxLength: 1000, text: "Que nível dos que a app propôs te pareceu errado, e porquê? (opcional)" },
    ],
  },
};
