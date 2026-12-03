# Testes ponta a ponta

Correm a app local ligada à produção, com a **conta de demonstração** (família fictícia, crianças C1 e C2). Nunca com contas de famílias reais.

```
E2E_EMAIL=teste.automatico@nexseed.pt \
E2E_PASSWORD="$(security find-generic-password -s nexseed-demo-password -w)" \
npx playwright test
```

Precisam de `.env.local` com `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (públicas). Sem as variáveis `E2E_*`, os testes são ignorados (é o caso do CI).
