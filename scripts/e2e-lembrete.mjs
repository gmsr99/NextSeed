#!/usr/bin/env node
// I-45 revisão: testa send-sunday-reminder na produção só com a família de demonstração
// (fictícia). Mexe só nas escolhas das contas de teste e repõe-as no fim.
// Envia um email real de teste para o membro fictício. Uso: node scripts/e2e-lembrete.mjs
import { execSync } from "node:child_process";
const REF = "lqznbdfgyeikeepxgeoo";
const SBT = execSync("security find-generic-password -s nexseed-supabase-token -w").toString().trim();
const keys = await (await fetch(`https://api.supabase.com/v1/projects/${REF}/api-keys?reveal=true`, { headers: { Authorization: `Bearer ${SBT}` } })).json();
const SR = keys.find((k) => k.name === "service_role").api_key;
const sql = async (query) => {
  const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, { method: "POST", headers: { Authorization: `Bearer ${SBT}`, "Content-Type": "application/json" }, body: JSON.stringify({ query }) });
  if (!r.ok) throw new Error(`SQL ${r.status} ${await r.text()}`);
  return r.json();
};
const [{ id: FAM }] = await sql(`select f.id from public.families f join auth.users u on u.id = f.user_id where u.email = 'teste.automatico@nexseed.pt'`);
const spaces = (email, arr) => sql(`update public.user_spaces set spaces = '{${arr}}' where user_id = (select id from auth.users where email = '${email}')`);
const call = async () => {
  const r = await fetch(`https://${REF}.supabase.co/functions/v1/send-sunday-reminder?teste=${FAM}`, { method: "POST", headers: { Authorization: `Bearer ${SR}` } });
  return `${r.status} ${JSON.stringify((await r.json()).results ?? {})}`;
};
try {
  await sql(`update public.families set financinhas_enabled = true where id = '${FAM}'`);
  await spaces("teste.automatico@nexseed.pt", "financinhas");
  console.log("responsável só Financinhas, membro NexSeed:", await call());
  await spaces("teste.convite@nexseed.pt", "financinhas");
  console.log("ninguém com a NexSeed:", await call());
} finally {
  await spaces("teste.automatico@nexseed.pt", "nexseed");
  await spaces("teste.convite@nexseed.pt", "nexseed");
  await sql(`update public.families set financinhas_enabled = false where id = '${FAM}'`);
  console.log("reposto");
}
