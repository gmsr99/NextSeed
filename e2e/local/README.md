# Testes com o papel de equipa (Supabase local)

O Fórum, a moderação e as páginas `/equipa` precisam de um utilizador da equipa (`team_admins`). A conta de demonstração da produção não é da equipa e não deve passar a ser, e credenciais de uma conta da equipa nunca vão para o GitHub.

Por isso, estes testes correm no CI (job `e2e-equipa`) contra um **Supabase local** (Docker):
1. `bash scripts/e2e-local/start.sh` (T-28): `npx supabase start` (só base de dados, autenticação e API; `supabase/config.toml` desliga as migrações e o seed automáticos) com até 3 tentativas, espera que a API responda e, se a sementeira falhar, recomeça do zero uma vez. Quando o job falha, os registos dos contentores e do Playwright ficam no artefacto `e2e-equipa-registos-*` (7 dias).
2. Dentro do mesmo script, `node scripts/e2e-local/setup.mjs` carrega a estrutura da produção (`scripts/db-test/prod_schema.sql`), cria dois utilizadores fictícios com palavras-passe aleatórias desta execução (equipa e família) e os dados de `scripts/e2e-local/seed.sql`, e escreve `.env.local` com o Supabase local.
3. `npx playwright test e2e/local`.

No Mac da equipa não há Docker: estes testes só correm no CI. Os outros e2e continuam a usar a conta de demonstração contra a produção.
