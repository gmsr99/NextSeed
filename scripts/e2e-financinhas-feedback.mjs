#!/usr/bin/env node
// I-53 · Preparação do e2e/financinhas-feedback.spec.ts, SÓ na família
// fictícia da conta de demonstração (teste.automatico@nexseed.pt).
//
//   node scripts/e2e-financinhas-feedback.mjs aula     uma aula de teste por dar há 9 dias (C1)
//   node scripts/e2e-financinhas-feedback.mjs trilho N perfil da Financinhas (se faltar) e a sessão N do Trilho por dar (C1)
//   node scripts/e2e-financinhas-feedback.mjs apagar   apaga as aulas de teste, o perfil, o estado e as respostas desta conta
//
// As aulas de teste têm o título "[e2e] aula de teste". Lê o token da Keychain e nunca o imprime.
import { execSync } from "node:child_process";

const OWNER = "teste.automatico@nexseed.pt";
const REF = "lqznbdfgyeikeepxgeoo";
const SBT = execSync("security find-generic-password -s nexseed-supabase-token -w").toString().trim();
const sql = async (query) => {
  for (let i = 0; i < 5; i++) {
    const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
      method: "POST", headers: { Authorization: `Bearer ${SBT}`, "Content-Type": "application/json" }, body: JSON.stringify({ query }),
    });
    if (r.ok) return r.json();
    if (r.status < 500) throw new Error(`SQL ${r.status}`);
    await new Promise((res) => setTimeout(res, 2000 * (i + 1)));
  }
  throw new Error("SQL indisponível");
};
const [row] = await sql(`select f.id as fam, u.id as uid from public.families f join auth.users u on u.id = f.user_id where u.email = '${OWNER}'`);
const uuid = /^[0-9a-f-]{36}$/;
if (!uuid.test(row?.fam ?? "") || !uuid.test(row?.uid ?? "")) throw new Error("conta de demonstração não encontrada");
const clear = `do $$ begin
  if to_regclass('public.fin_feedback_state') is not null then
    delete from public.fin_feedback_responses where user_id = '${row.uid}';
    delete from public.fin_feedback_state where user_id = '${row.uid}';
  end if;
  delete from public.fin_lessons where family_id = '${row.fam}' and title = '[e2e] aula de teste';
  -- a conta de demonstração não tem Financinhas fora dos testes: o perfil é do teste
  delete from public.fin_profiles where family_id = '${row.fam}';
end $$;`;
const mode = process.argv[2];
if (mode === "apagar") {
  await sql(clear);
} else if (mode === "aula") {
  await sql(`${clear}
    insert into public.fin_lessons (family_id, child_id, status, tier, track_session, discovery_mode, title, created_at)
    select '${row.fam}', c.id, 'por_dar', '7-8', 2, 'MD1', '[e2e] aula de teste', now() - interval '9 days'
    from public.children c where c.family_id = '${row.fam}' order by c.created_at limit 1;`);
} else if (mode === "trilho") {
  const n = Number(process.argv[3]);
  if (!Number.isInteger(n) || n < 1 || n > 12) throw new Error("trilho N (1 a 12)");
  await sql(`
    insert into public.fin_profiles (child_id, family_id, stage)
    select c.id, '${row.fam}', 'trilho' from public.children c where c.family_id = '${row.fam}' order by c.created_at limit 1
    on conflict do nothing;
    insert into public.fin_lessons (family_id, child_id, status, tier, track_session, discovery_mode, title, created_at)
    select '${row.fam}', c.id, 'por_dar', '7-8', ${n}, 'MD1', '[e2e] aula de teste', now()
    from public.children c where c.family_id = '${row.fam}' order by c.created_at limit 1;`);
} else {
  throw new Error("modo: aula | trilho N | apagar");
}
console.log(`financinhas feedback (${mode}): ok`);
