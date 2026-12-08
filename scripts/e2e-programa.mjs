#!/usr/bin/env node
// I-51 · Inscrição de teste no programa de arranque, SÓ na família fictícia
// da conta de demonstração (teste.automatico@nexseed.pt). Usado por
// e2e/programa.spec.ts.
//
//   node scripts/e2e-programa.mjs aberta   inscrição com a ronda 1 aberta (faltam 3 dias)
//   node scripts/e2e-programa.mjs prazo    inscrição com o prazo da ronda 1 passado
//   node scripts/e2e-programa.mjs apagar   apaga a inscrição e as respostas de teste
//
// Lê o token da Keychain e nunca o imprime. Não toca em nenhuma outra família.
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

const [fam] = await sql(`select f.id from public.families f join auth.users u on u.id = f.user_id where u.email = '${OWNER}'`);
if (!fam?.id || !/^[0-9a-f-]{36}$/.test(fam.id)) throw new Error("família de demonstração não encontrada");
const F = fam.id;
const mode = process.argv[2];

// Só linhas desta família de demonstração
// (sem a migração 051, não há nada para apagar)
const clear = `do $$ begin
  if to_regclass('public.program_feedback') is not null then
    delete from public.program_feedback where family_id = '${F}';
    delete from public.program_enrollments where family_id = '${F}';
  end if;
end $$;`;

if (mode === "apagar") {
  await sql(clear);
} else if (mode === "aberta" || mode === "prazo") {
  const entered = mode === "aberta" ? "now() - interval '1 month' + interval '3 days'" : "now() - interval '40 days'";
  await sql(`${clear} insert into public.program_enrollments (family_id, entered_at, status) values ('${F}', ${entered}, 'ativo');`);
} else {
  throw new Error("modo: aberta | prazo | apagar");
}
console.log(`programa (${mode}): ok`);
