# Financinhas · importação do histórico (I-42, I-39, I-41, I-43, I-44)

Noite 4, 11 dez 2026. As cinco melhorias pedidas pelo Elton nos testes de 28 nov (V-42). Respeita a D-030: o código fica em `src/lib/financinhas/importer.ts` e `src/components/financinhas/ImportDialog.tsx`; sem "NexSeed" no núcleo. **Sem migração**: as tabelas `fin_lessons`, `fin_signals` e `fin_skill_events` (031) já têm tudo.

## O que muda
- **I-42 · Níveis como propostas.** A pré-visualização lista cada nível (criança, competência, nível, data, nota). Nada vem aceite: "Aceitar" um a um (caixa) ou "Aceitar todos" ("Tirar todos" desfaz). Só os aceites são gravados, e só para crianças ainda sem fotografia (as outras aparecem esbatidas: "já tem fotografia: não entra"). Respeita a regra de ouro: os níveis só sobem por observação.
- **I-39 · Os dois formatos.** Aceita as crianças numa lista, como o ficheiro do script (`{ criancas: [{ key, fotografia: { date, levels, notes }, aulas: [...], sinais: [...] }] }`), além das aulas numa lista no topo (`{ aulas: [...], niveis: {...} }`) e do mapa por criança. Campos do script reconhecidos: `title`, `date`, `status` ("planeada" fica por dar), `themes`, `skills`, `reinforce`, `mode`, `interest`, `tracking`. O ficheiro real (fora do repositório) passou de "Não encontrei aulas nem níveis" para 12 aulas, 26 níveis e 13 sinais, sem avisos (só contagens verificadas).
- **I-41 · Sinais "o que observar".** Entram como sinais por confirmar (`fin_signals`, origem "aula", estado "pendente"), iguais aos das aulas feitas na app, ligados à aula pelo título ou pela data. Vêm da lista `sinais` de cada criança (`{ skill, target, description, lesson }`) ou de frases dentro da aula ("AD3 sobe a 3 se nomear sozinho uma vontade que passou"). Sem nível alvo, fica o seguinte ao atual. Não repete um sinal igual que já esteja por confirmar.
- **I-43 · A mesma aula noutra data.** Em vez de duplicar, aparece em "Já existe uma aula com o mesmo título noutra data", com a escolha: deixar como está (por omissão), substituir pela do ficheiro ou guardar as duas.
- **I-44 · Descarregar exemplo.** Quando o ficheiro não serve, a mensagem explica o que faltou e há o botão "Descarregar exemplo" (`exemplo-historico-financinhas.json`, uma criança fictícia, duas aulas, níveis e um sinal), que a importação aceita.

## Testes
- `src/lib/__tests__/financinhasImport.test.ts` com ficheiros fictícios em `src/lib/__tests__/fixtures/financinhas/` (formato do script, lista no topo, ficheiro com erros; acentos e emoji nos títulos).
- `e2e/financinhas-importar.spec.ts`: no browser, com a conta de demonstração, sem gravar nada (falha com exemplo, formato do script, níveis por aceitar, sinais).

## Fica de fora
- O perfil (`profile`: fase, semanada) do ficheiro do script não é importado: a fase e a semanada escolhem-se na app. Se o Elton quiser, é um passo seguinte pequeno.
