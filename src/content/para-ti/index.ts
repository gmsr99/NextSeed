// "Para ti" (CUI-01, I-46; arquitetura I-54). Cuidar de quem cuida.
// Conteúdo fixo, igual para todas as famílias, escrito pela equipa. Sem IA e
// sem dados de crianças: só se guarda o que cada adulto já leu (migração 048).
//
// Acrescentar conteúdo é só escrever texto:
// - palavra da semana: um objeto em palavras.ts (com a semana e o estado);
// - percurso novo: um ficheiro em percursos/<id>.ts e uma linha em PERCURSOS;
// - leitura nova: um objeto no percurso, com estado "rascunho" até ser revista.
// Guia: docs/conteudos/para-ti-guia.md. Testes: src/lib/__tests__/paraTi*.test.ts
export * from "./types";
export { PALAVRAS } from "./palavras";
import type { Percurso } from "./types";
import { cuidarDeTi } from "./percursos/cuidar-de-ti";
import { osDoisPapeis } from "./percursos/os-dois-papeis";
import { rotinaSemRigidez } from "./percursos/rotina-sem-rigidez";
import { oOlharDosOutros } from "./percursos/o-olhar-dos-outros";
import { quandoACriancaNaoQuer } from "./percursos/quando-a-crianca-nao-quer";
import { irmaosDeIdadesDiferentes } from "./percursos/irmaos-de-idades-diferentes";
import { tempoParaOCasalEParaTi } from "./percursos/tempo-para-o-casal-e-para-ti";

/** Pela ordem em que aparecem no Para ti. */
export const PERCURSOS: Percurso[] = [
  cuidarDeTi,
  osDoisPapeis,
  rotinaSemRigidez,
  oOlharDosOutros,
  quandoACriancaNaoQuer,
  irmaosDeIdadesDiferentes,
  tempoParaOCasalEParaTi,
];
