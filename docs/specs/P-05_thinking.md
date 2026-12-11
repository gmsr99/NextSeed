# P-05 · O "thinking" do Gemini na análise de cobertura: medição

Noite 5, 11 dez 2026. **Nada mudou em produção.** A decisão é do Elton (Q-25).

## O que se mediu
- **A mesma análise** que `analyze-curriculum-coverage` faz hoje: o mesmo pedido, o mesmo modelo (`gemini-2.5-flash`) e a mesma temperatura (0.1). Duas versões:
  - **com** thinking: como está hoje. Não há `thinkingConfig`, por isso o modelo decide sozinho quanto pensa.
  - **sem** thinking: `thinkingBudget: 0`, como já é no plano semanal.
- **Dados:** 12 atividades **fictícias** de uma criança do 2.º ano (ditado, leitura, carta, contas, tabuada, medidas, moedas, ciclo da água, feijões, bombeiros, aguarelas, macaca) e os 6 objetivos do 2.º ano do Currículo NexSeed (base de dados).
- **Como:** uma função temporária (`medir-p05`), só para a conta de demonstração e sem gravar nada. Foi publicada a partir do `main`, chamada 22 vezes e apagada logo a seguir (merge `cc2e3d1`; removida do `main` no merge desta spec).

## Números (respostas válidas: 7 com, 5 sem)

| | com thinking (hoje) | sem thinking |
|---|---|---|
| Tempo (mediana) | 2,7 s (2,2 a 3,1) | 2,3 s (2,3 a 3,1) |
| Tokens de entrada | 2 140 | 2 140 |
| Tokens de resposta | 1 048 | 1 048 |
| Tokens de raciocínio | **0 em todas** | 0 |
| Custo estimado por análise (preço pago do 2.5 Flash, 0,30 $/M de entrada e 2,50 $/M de saída) | ≈ 0,003 $ | ≈ 0,003 $ |
| Ligações atividade → objetivo | 4 (6 vezes) e 3 (1 vez) | 4 (sempre) |

- **Qualidade:** as ligações são as mesmas nos dois modos: leitura → interpretar textos, carta → escrever textos, tabuada → tabuadas, feijões → classificar plantas. Só muda a confiança, entre 0,05 e 0,1, e muda tanto entre corridas do mesmo modo como entre modos. Nenhuma resposta ficou pior sem thinking. A única diferença foi uma corrida **com** thinking que perdeu a ligação mais fraca (feijões → plantas, 0,5–0,6).
- **Porquê:** com um pedido deste tamanho, o 2.5 Flash decide não pensar. Hoje o thinking não custa nem atrasa nada. Pode passar a custar com famílias com muitos registos ou com o currículo completo, porque o modelo decide sozinho quanto pensa e esses tokens pagam-se como resposta.
- **Achado mais importante:** dos 22 pedidos, **10 deram 503** (Gemini ocupado). A análise de cobertura não tem nenhuma nova tentativa nem modelo de recurso: hoje, perto de metade das análises falharia. O plano semanal já tem as duas coisas (P-37, corrigido no T-30).

## Recomendação
**Opção A:** desligar o thinking (`thinkingBudget: 0`) **e** dar à análise de cobertura a mesma cadeia de novas tentativas do plano (`_shared/geminiChain.ts`, T-30). Razões:
- não se mediu nenhuma perda de qualidade;
- o tempo e o custo ficam previsíveis quando o currículo e os registos crescerem;
- é a mesma configuração do plano semanal;
- as novas tentativas resolvem o problema real, que são os 503.

## Opções para o Elton (Q-25)
- **A (recomendada):** sem thinking e com novas tentativas. Cerca de 1 h, com teste.
- **B:** manter o thinking e acrescentar só as novas tentativas. Hoje não custa nada, mas o custo e o tempo podem subir sem aviso.
- **C:** deixar tudo como está. Perto de metade das análises pode falhar quando o Gemini está ocupado.

## Limites da medição
Só se mediu o 2.º ano, com 6 objetivos, porque é o que a base de dados tem hoje. Com o currículo completo o pedido cresce, e então o thinking pode entrar. Vale a pena repetir a medição nessa altura, com a mesma função (está no histórico do `main`).
