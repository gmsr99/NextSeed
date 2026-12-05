#!/usr/bin/env node
// Prepara o convidado de demonstração (I-45): um convite pendente para
// teste.convite@nexseed.pt na família fictícia da conta de demonstração, sem
// escolha de espaços, e devolve (no stdout, em JSON) uma sessão desse convite.
// Não envia emails. Só toca nesta conta de teste. Lê as chaves da Keychain e
// nunca as imprime. Usado por e2e/convite.spec.ts (não correr à mão: a sessão
// sai no stdout).
import { execSync } from "node:child_process";

const EMAIL = "teste.convite@nexseed.pt";
const OWNER = "teste.automatico@nexseed.pt";
const REF = "lqznbdfgyeikeepxgeoo";
const U = `https://${REF}.supabase.co`;
const sec = (s) => execSync(`security find-generic-password -s ${s} -w`).toString().trim();
const SBT = sec("nexseed-supabase-token");
const keys = await (await fetch(`https://api.supabase.com/v1/projects/${REF}/api-keys?reveal=true`, { headers: { Authorization: `Bearer ${SBT}` } })).json();
const SR = keys.find((k) => k.name === "service_role").api_key;
const ANON = keys.find((k) => k.name === "anon").api_key;
const sql = async (query) => {
  const r = await fetch(`https://api.supabase.com/v1/projects/${REF}/database/query`, {
    method: "POST", headers: { Authorization: `Bearer ${SBT}`, "Content-Type": "application/json" }, body: JSON.stringify({ query }),
  });
  if (!r.ok) throw new Error(`SQL ${r.status}`);
  return r.json();
};

const [fam] = await sql(`select f.id, f.user_id from public.families f join auth.users u on u.id = f.user_id where u.email = '${OWNER}'`);
if (!fam) throw new Error("família de demonstração não encontrada");
// Convite pendente e sem escolha de espaços (só esta conta de teste, fictícia)
await sql(`
  insert into public.family_invites (family_id, email, invited_by, status)
    values ('${fam.id}', '${EMAIL}', '${fam.user_id}', 'pending')
    on conflict (family_id, email) do update set status = 'pending';
  delete from public.user_spaces where user_id = (select id from auth.users where email = '${EMAIL}');
`);
const [{ n }] = await sql(`select count(*)::int n from auth.users where email = '${EMAIL}'`);
const type = n === 0 ? "invite" : "magiclink";
const admin = { apikey: SR, Authorization: `Bearer ${SR}`, "Content-Type": "application/json" };
const link = await (await fetch(`${U}/auth/v1/admin/generate_link`, {
  method: "POST", headers: admin, body: JSON.stringify({ type, email: EMAIL, data: { family_id: fam.id } }),
})).json();
const token_hash = link.hashed_token ?? link.properties?.hashed_token;
if (!token_hash) throw new Error("sem link de convite");
const session = await (await fetch(`${U}/auth/v1/verify`, {
  method: "POST", headers: { apikey: ANON, "Content-Type": "application/json" }, body: JSON.stringify({ type, token_hash }),
})).json();
if (!session.access_token) throw new Error("sessão do convite falhou");
process.stdout.write(JSON.stringify({ access_token: session.access_token, refresh_token: session.refresh_token, expires_in: session.expires_in, type }));
