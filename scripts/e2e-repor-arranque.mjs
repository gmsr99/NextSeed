#!/usr/bin/env node
// Prepara a conta de demonstração do arranque (família fictícia) para os testes
// e2e do onboarding (I-45): cria-a se não existir e repõe o arranque por fazer,
// sem escolha de espaços. Só toca nesta conta. Lê as chaves da Keychain e
// nunca as imprime. Uso: node scripts/e2e-repor-arranque.mjs
import { execSync } from "node:child_process";

const EMAIL = "teste.arranque@nexseed.pt";
const REF = "lqznbdfgyeikeepxgeoo";
const U = `https://${REF}.supabase.co`;
const sec = (s) => execSync(`security find-generic-password -s ${s} -w`).toString().trim();
const SBT = sec("nexseed-supabase-token");
let pw;
try { pw = sec("nexseed-demo2-password"); } catch {
  pw = execSync("openssl rand -base64 24 | tr -d '/+=' | cut -c1-24").toString().trim();
  execSync(`security add-generic-password -a ${EMAIL} -s nexseed-demo2-password -w '${pw}'`);
}
const keys = await (await fetch(`https://api.supabase.com/v1/projects/${REF}/api-keys?reveal=true`, { headers: { Authorization: `Bearer ${SBT}` } })).json();
const SR = keys.find((k) => k.name === "service_role").api_key;
const sql = async (query) => {
  const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
    method: "POST", headers: { Authorization: `Bearer ${SBT}`, "Content-Type": "application/json" }, body: JSON.stringify({ query }),
  });
  if (!r.ok) throw new Error(`SQL ${r.status}`);
  return r.json();
};
const [{ n }] = await sql(`select count(*)::int n from auth.users where email = '${EMAIL}'`);
if (n === 0) {
  const r = await fetch(`${U}/auth/v1/admin/users`, {
    method: "POST", headers: { apikey: SR, Authorization: `Bearer ${SR}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email: EMAIL, password: pw, email_confirm: true, user_metadata: { family_name: "Família de demonstração do arranque" } }),
  });
  if (!r.ok) throw new Error(`criar conta: ${r.status}`);
}
// Repor: arranque por fazer, sem escolha de espaços, Financinhas desligada.
// Só nesta conta de teste (fictícia).
await sql(`
  update public.families set onboarding_completed_at = null, onboarding_step = 0, financinhas_enabled = false
    where user_id = (select id from auth.users where email = '${EMAIL}');
  delete from public.user_spaces where user_id = (select id from auth.users where email = '${EMAIL}');
  -- Sem email de boas-vindas para a conta de teste (a função só o envia uma vez)
  update auth.users set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"welcome_sent_at": "teste"}'::jsonb
    where email = '${EMAIL}';
`);
console.log("conta do arranque pronta");
