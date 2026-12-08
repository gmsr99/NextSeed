// I-04 (noite 3) · Retenção das contas grátis, em ENSAIO (flag
// app_config.retention_enabled = false): só a lista para a equipa e o texto do
// aviso. Não se envia nenhum email nem se apaga nada. A validar pelo jurista (Q-23).

/** Meses sem atividade até ao aviso; dias entre o aviso e apagar as fotos. */
export const RETENTION = { meses: 9, diasAteApagarFotos: 30 } as const;

/** O que conta como atividade (igual à função retention_candidates, migração 055). */
export const ATIVIDADE = [
  "entrar na app (início de sessão de qualquer adulto da família, ou uma sessão aberta)",
  "registar no Diário",
  "gerar um plano semanal",
];

/** Endereço da exportação a partir do aviso (abre Definições › Privacidade e dados). */
export const EXPORT_LINK = "/settings?exportar=1";

export function retentionEmail(siteUrl: string, fotosApagadasEm: string): { subject: string; text: string } {
  return {
    subject: "As vossas fotos na NexSeed",
    text: [
      "Olá,",
      "",
      `Há ${RETENTION.meses} meses que não usam a NexSeed. Está tudo bem: a conta continua aberta e o que registaram é vosso.`,
      "",
      `Para não guardarmos fotografias de crianças mais tempo do que o necessário, a ${fotosApagadasEm} apagamos as fotos do Diário desta conta. Os textos, os planos e o resto ficam.`,
      "",
      `Se quiserem guardar tudo, incluindo as fotos, exportem os vossos dados aqui: ${siteUrl.replace(/\/+$/, "")}${EXPORT_LINK}`,
      "",
      "Se voltarem a entrar antes disso, nada é apagado.",
      "",
      "Um abraço,",
      "A equipa NexSeed",
    ].join("\n"),
  };
}
