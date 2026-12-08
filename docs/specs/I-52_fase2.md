# I-52 · Fase 2 (só especificação, não construir): agenda nos dois sentidos

## O que seria
A família liga a conta Google à NexSeed (login Google, OAuth 2.0) e a agenda sincroniza nos dois sentidos: o que criam na Google Calendar aparece na NexSeed e vice-versa. Hoje (fase 1) é só da app para a Google, por endereço privado.

## Como funcionaria
- Botão "Ligar a minha Google Calendar" → consentimento Google com o âmbito mínimo. Para escrever num calendário próprio, `https://www.googleapis.com/auth/calendar.app.created` (só os calendários que a app cria) é preferível a `calendar` ou `calendar.events` (todos os calendários da pessoa).
- A NexSeed cria um calendário "NexSeed · Família" na conta da pessoa e escreve lá; lê de volta as alterações desse calendário com `events.list` e `syncToken` (sincronização incremental) ou notificações push (`events.watch`, canal que expira e tem de ser renovado).
- Tokens de acesso e de atualização guardados cifrados (Supabase Vault ou coluna cifrada), por adulto; revogação ao desligar e ao apagar a conta.
- Conflitos: a última alteração ganha, com registo; eventos da comunidade só num sentido (não se editam na Google).

## Hipóteses a confirmar
- **Verificação da app pela Google**: âmbitos de calendário são "sensíveis"; uma app pública com esses âmbitos precisa de verificação (ecrã de consentimento, política de privacidade, domínio verificado, vídeo de demonstração). Pode demorar **semanas** (hipótese a confirmar na consola Google Cloud). Com `calendar.app.created` o processo pode ser mais leve (a confirmar). Sem verificação: limite de 100 utilizadores de teste e aviso "app não verificada".
- Âmbitos "restritos" (ex.: Gmail) obrigariam a auditoria de segurança paga; calendário não é restrito (a confirmar).

## Custos
- API Google Calendar: sem custo direto nas quotas normais (a confirmar para o volume esperado).
- Desenvolvimento: L (OAuth, armazenamento seguro de tokens, sincronização incremental, conflitos, renovação de canais push, testes). Manutenção contínua: mudanças da API, tokens expirados, erros silenciosos de sincronização.
- Tempo do fundador: verificação da Google (formulários, vídeo, respostas), revisão jurídica.

## Riscos
- RGPD: a NexSeed passaria a **ler** o calendário da pessoa (pode ter dados de terceiros e de saúde, ex.: consultas). Novo tratamento, avaliação no doc 04, subcontratante Google, política de privacidade revista.
- Segurança: tokens Google de longa duração na nossa base de dados aumentam o impacto de uma fuga.
- Suporte: sincronizações a meio, duplicados e eventos apagados nos dois lados geram pedidos de ajuda.
- Dependência de uma só plataforma (Apple e Outlook ficariam na fase 1).

## Recomendação
Esperar pelos dados de uso da fase 1 (quantos adultos criam o endereço, quantos o mantêm). Só avançar se houver pedido claro para criar eventos na Google e vê-los na NexSeed. Antes: confirmar com a Google o âmbito e o prazo de verificação, e com o jurista o novo tratamento.
