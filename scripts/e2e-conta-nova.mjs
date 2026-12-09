#!/usr/bin/env node
// I-58 · Conta nova FICTÍCIA para o e2e do caminho até ao 1.º plano.
//
//   node scripts/e2e-conta-nova.mjs criar    cria nova.<aleatório>@exemplo.invalid e devolve {email, password} (stdout)
//   node scripts/e2e-conta-nova.mjs apagar <email>   apaga essa conta (só endereços @exemplo.invalid que comecem por "nova.")
//
// Lê o token da Keychain e nunca o imprime. Não toca em nenhuma outra conta.
import { execSync } from "node:child_process";
import { randomBytes } from "node:crypto";

const REF = "lqznbdfgyeikeepxgeoo";
const U = `https://${REF}.supabase.co`;
const SBT = execSync("security find-generic-password -s nexseed-supabase-token -w").toString().trim();
const keys = await (await fetch(`https://api.supabase.com/v1/projects/${REF}/api-keys?reveal=true`, { headers: { Authorization: `Bearer ${SBT}` } })).json();
const SR = keys.find((k) => k.name === "service_role").api_key;
const admin = { apikey: SR, Authorization: `Bearer ${SR}`, "Content-Type": "application/json" };
const mode = process.argv[2];

if (mode === "criar") {
  const email = `nova.${randomBytes(5).toString("hex")}@exemplo.invalid`;
  const password = randomBytes(18).toString("base64url");
  const r = await fetch(`${U}/auth/v1/admin/users`, { method: "POST", headers: admin, body: JSON.stringify({ email, password, email_confirm: true }) });
  if (!r.ok) throw new Error(`criar: ${r.status}`);
  process.stdout.write(JSON.stringify({ email, password }));
} else if (mode === "apagar") {
  const email = process.argv[3] ?? "";
  if (!/^nova\.[0-9a-f]{10}@exemplo\.invalid$/.test(email)) throw new Error("só contas nova.*@exemplo.invalid");
  const list = await (await fetch(`${U}/auth/v1/admin/users?per_page=1000`, { headers: admin })).json();
  const u = (list.users ?? []).find((x) => x.email === email);
  if (!u) { console.log("já não existe"); process.exit(0); }
  const r = await fetch(`${U}/auth/v1/admin/users/${u.id}`, { method: "DELETE", headers: admin });
  if (!r.ok) throw new Error(`apagar: ${r.status}`);
  console.log("conta de teste apagada (a família cai em cascata)");
} else {
  throw new Error("modo: criar | apagar <email>");
}
