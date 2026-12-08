# I-52 · Agenda da família na Google Calendar (fase 1: um sentido)

Pedido do Elton (missão da noite 1, 8 dez 2026). A fase 2 (dois sentidos, com login Google) só está especificada: `docs/specs/I-52_fase2.md`.

## Problema
As famílias vivem na Google Calendar (ou no calendário do iPhone, ou no Outlook). A agenda da NexSeed (eventos da família, pausas, eventos da comunidade a que se juntaram) fica fechada na app: têm de a consultar em dois sítios.

## Proposta
Cada adulto pode criar um **endereço privado** (feed iCalendar) que a Google Calendar, a Apple e o Outlook subscrevem. Um só sentido: da app para o calendário. Nada volta para a NexSeed.

- **Token**: 32 bytes aleatórios, criados no browser; o endereço mostra-se uma vez. Na base de dados fica só o **hash SHA-256** (`calendar_feeds.token_hash`). Um endereço ativo por adulto; criar um novo desliga o anterior.
- **Edge function `calendar-feed`** (segunda exceção ao `verify_jwt`: os calendários não enviam login). O acesso é só o token no endereço. Token errado, revogado ou de quem já não é da família → **404 genérico**. Limite de 60 pedidos por hora e por token (na BD, `calendar_feed_hit`) e um limite em memória por IP. Sem cookies; erros sem detalhes internos.
- **O que entra** (`text/calendar`, RFC 5545, gerador próprio em `supabase/functions/_shared/ics.ts`):
  - eventos da família (`calendar_events`), de 60 dias para trás a um ano para a frente; com hora (fuso Europe/Lisboa, `VTIMEZONE`) ou de dia inteiro;
  - eventos da comunidade que a família juntou à agenda (com o local público; cancelados saem com `STATUS:CANCELLED`);
  - extracurriculares ativas, semanais (`RRULE:FREQ=WEEKLY`);
  - pausas e férias do calendário da família (dias inteiros, `DTEND` exclusivo);
  - se ligado, os dias de estudo dos planos guardados, com o título neutro "Dia de estudo".
- **Sem nomes das crianças por omissão**: quando um evento é de uma criança, aparece a inicial (ex.: "C. · Natação"). Com "Mostrar os nomes das crianças" ligado, aparece o primeiro nome. As notas dos eventos **não** vão para o calendário (minimização).
- `UID` estáveis (`<tipo>-<id>@nexseed.pt`), para a Google atualizar em vez de duplicar.

### Ecrã
Em Agenda (separador "Minha família") e em Definições, o cartão **"Ver na Google Calendar"**: uma frase a explicar, "Criar endereço", o endereço com "Copiar", "Abrir na Google Calendar" (`https://calendar.google.com/calendar/r?cid=` + endereço `webcal://` codificado), a nota "A Google atualiza de algumas em algumas horas", os interruptores "Incluir os dias de estudo" e "Mostrar os nomes das crianças" (desligado; ao ligar, explica que os nomes passam a estar também na conta Google) e "Desligar" (revoga). Ajudas com o `InfoTip`.

**Só a equipa vê** enquanto `app_config.calendar_sync_open = false`. Quando o Elton testar e abrir (`update public.app_config set calendar_sync_open = true`), o cartão fica atrás de `<FeatureGate feature="agenda_sync_google">` (na matriz do I-04, plano Família; com a faturação desligada, aberto a todos).

### Exceção ao `verify_jwt` (consciente)
`calendar-feed` publica-se com `--no-verify-jwt`. Proteção: token de 256 bits só conhecido pelo adulto, guardado em hash; 404 genérico; limites de pedidos; revogação imediata ("Desligar"). Registado no `CLAUDE.md`.

## Critérios de aceitação
- O `.ics` é lido sem erros por um parser independente (teste com `ical.js`), com fuso, dias inteiros e recorrências certos.
- Token errado ou revogado → 404 sem corpo útil. A função não põe cookies (a Cloudflare à frente do Supabase pode acrescentar o seu `__cf_bm`, de proteção contra robôs, em todas as funções; não é nosso nem leva dados).
- Por omissão, nenhum nome de criança no `.ics` (teste).
- RLS: cada adulto vê e gere só os seus endereços; não vê o hash de outro; anon nada; ninguém apaga a partir do browser (desligar = `revoked_at`).
- Exportação inclui os endereços do adulto (sem o hash); apagar a conta apaga-os (cascata).

## Impacto técnico
- BD: **052** `calendar_feeds`, coluna `app_config.calendar_sync_open`, função `calendar_feed_hit` (só service role). Reversão e testes (`100_calendar_feeds.test.sql`).
- Edge: `calendar-feed`; partilhados `_shared/ics.ts` e `_shared/calendarFeed.ts` (testados com o vitest).
- Front: `src/lib/calendarFeed.ts`, `src/hooks/useCalendarFeed.ts`, `src/components/agenda/CalendarSyncCard.tsx`.
- Dependência só de testes: `ical.js` (devDependency, para validar o `.ics`; não entra no site nem nas funções).

## RGPD
- **Nota para o doc 04 (tratamento novo):** "Agenda na Google Calendar (I-52). Tratamento iniciado pelo adulto: quando cria o endereço, a agenda da família (títulos, datas e horas dos eventos, pausas, extracurriculares, eventos da comunidade a que se juntaram e, se escolher, os dias de estudo) passa a ser lida pelo serviço de calendário que ele escolher (Google, Apple, Microsoft), por escolha dele e para a conta dele. Por omissão, sem nomes das crianças (só iniciais) e sem as notas dos eventos. O adulto desliga quando quiser; o endereço deixa de funcionar de imediato, mas o que o serviço já copiou fica na conta dele até o calendário atualizar ou ele o apagar. Base: execução do serviço pedido pelo adulto. A NexSeed guarda só o hash do endereço e a data do último acesso."
- **Linha para a Política de Privacidade:** "Se ligares a agenda a um calendário externo (por exemplo, a Google Calendar), os títulos, as datas e as horas da agenda da família passam a ser lidos por esse serviço, na tua conta e por tua escolha. Por omissão, sem os nomes das crianças. Podes desligar a qualquer momento em Agenda ou em Definições."
- **Pergunta para o jurista (lista da Q-04):** em `docs/SYNC_GOOGLE_DOCS.md`.
- Títulos escritos pelos pais podem ter nomes das crianças: o cartão diz-lhes que o calendário mostra os títulos tal como estão.

## Esforço
M.
