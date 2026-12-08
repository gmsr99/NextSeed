#!/usr/bin/env node
// I-52 · Apaga os endereços da agenda (calendar_feeds) do adulto da conta de
// demonstração (teste.automatico@nexseed.pt), criados pelo e2e/agenda-google.spec.ts.
// Só esta conta fictícia. Lê o token da Keychain e nunca o imprime.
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
const [u] = await sql(`select id from auth.users where email = '${OWNER}'`);
if (!u?.id || !/^[0-9a-f-]{36}$/.test(u.id)) throw new Error("conta de demonstração não encontrada");
await sql(`do $$ begin
  if to_regclass('public.calendar_feeds') is not null then
    delete from public.calendar_feeds where user_id = '${u.id}';
  end if;
end $$;`);
console.log("agenda (apagar): ok");
