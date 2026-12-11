#!/usr/bin/env node
// I-23 · Sinal "o que observar" de teste, SÓ na família fictícia da conta de
// demonstração (teste.automatico@nexseed.pt). Usado por e2e/diario-sinais.spec.ts.
//
//   node scripts/e2e-sinal.mjs criar    cria um sinal por confirmar (AD3) para a 1.ª criança
//   node scripts/e2e-sinal.mjs ver      mostra o estado do sinal de teste (pendente | confirmado)
//   node scripts/e2e-sinal.mjs apagar   apaga o sinal de teste, o nível que ele deu e o registo de teste do Diário
//
// Tudo o que cria tem a marca "[e2e I-23]". Lê o token da Keychain e nunca o
// imprime. Não toca em nenhuma outra família.
import { execSync } from "node:child_process";

const OWNER = "teste.automatico@nexseed.pt";
const REF = "lqznbdfgyeikeepxgeoo";
const MARCA = "[e2e I-23]";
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

const clear = `
  delete from public.fin_skill_events where family_id = '${F}' and signal_id in (select id from public.fin_signals where family_id = '${F}' and description like '%${MARCA}%');
  delete from public.fin_signals where family_id = '${F}' and description like '%${MARCA}%';
  delete from public.activities where family_id = '${F}' and title like '%${MARCA}%';`;

if (mode === "apagar") {
  await sql(clear);
  console.log("sinal (apagar): ok");
} else if (mode === "criar") {
  const [c] = await sql(`select id from public.children where family_id = '${F}' and school_year <> 'Pré-escolar' order by created_at limit 1`);
  if (!c?.id) throw new Error("sem criança do 1.º ciclo na família de demonstração");
  await sql(`${clear}
    insert into public.fin_signals (family_id, child_id, skill_code, target_level, description, origin, status)
    values ('${F}', '${c.id}', 'AD3', 3, 'Nomeia sozinho uma vontade que já passou. ${MARCA}', 'aula', 'pendente');`);
  console.log("sinal (criar): ok");
} else if (mode === "ver") {
  const rows = await sql(`select s.status, (select count(*) from public.fin_skill_events e where e.signal_id = s.id)::int as niveis
    from public.fin_signals s where s.family_id = '${F}' and s.description like '%${MARCA}%'`);
  console.log(JSON.stringify(rows));
} else {
  throw new Error("modo: criar | ver | apagar");
}
