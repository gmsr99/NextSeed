#!/usr/bin/env node
// Prepara o Supabase LOCAL (CI, com Docker) para os testes que precisam do
// papel de equipa. Nunca toca na produção nem usa credenciais reais.
//
// 1. Lê as chaves locais (`supabase status -o env`; são as chaves de exemplo
//    do Supabase local, públicas por natureza).
// 2. Carrega a estrutura da produção (scripts/db-test/prod_schema.sql).
// 3. Cria dois utilizadores fictícios (equipa e família), com palavras-passe
//    aleatórias desta execução, e os dados de scripts/e2e-local/seed.sql.
// 4. Escreve .env.local (URL e chave anon locais) e, no CI, as variáveis
//    E2E_* no $GITHUB_ENV.
import { execSync } from "node:child_process";
import { appendFileSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import pg from "pg";

const env = Object.fromEntries(
  execSync("npx supabase status -o env", { encoding: "utf8" })
    .split("\n").filter((l) => l.includes("=")).map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim().replace(/^"|"$/g, "")];
    }),
);
const API = env.API_URL, ANON = env.ANON_KEY, SR = env.SERVICE_ROLE_KEY, DB = env.DB_URL;
if (!API || !ANON || !SR || !DB) throw new Error("supabase status sem as chaves locais");
if (!/127\.0\.0\.1|localhost/.test(API + DB)) throw new Error("isto só corre contra o Supabase local");

const db = new pg.Client({ connectionString: DB });
await db.connect();
await db.query(readFileSync("scripts/db-test/prod_schema.sql", "utf8"));
// Migrações da semana ainda fora da fotografia da produção (idempotentes): 057 em diante
for (const f of readdirSync("supabase/migrations").filter((f) => /^0(5[7-9]|[6-9]\d)_.*\.sql$/.test(f)).sort()) {
  await db.query(readFileSync(`supabase/migrations/${f}`, "utf8"));
}

const pass = () => randomBytes(18).toString("base64url");
const users = {
  equipa: { email: "equipa.teste@exemplo.invalid", password: pass() },
  familia: { email: "familia.teste@exemplo.invalid", password: pass() },
};
for (const u of Object.values(users)) {
  const r = await fetch(`${API}/auth/v1/admin/users`, {
    method: "POST",
    headers: { apikey: SR, Authorization: `Bearer ${SR}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email: u.email, password: u.password, email_confirm: true }),
  });
  if (!r.ok) throw new Error(`criar utilizador local: ${r.status}`);
}
await db.query(readFileSync("scripts/e2e-local/seed.sql", "utf8"));
await db.end();

writeFileSync(".env.local", `VITE_SUPABASE_URL=${API}\nVITE_SUPABASE_ANON_KEY=${ANON}\n`);
if (process.env.GITHUB_ENV) {
  appendFileSync(process.env.GITHUB_ENV, [
    `E2E_LOCAL=1`,
    `E2E_EMAIL=${users.equipa.email}`, `E2E_PASSWORD=${users.equipa.password}`,
    `E2E_FAMILIA_EMAIL=${users.familia.email}`, `E2E_FAMILIA_PASSWORD=${users.familia.password}`,
    // T-33: os testes de situações criam e apagam as suas famílias fictícias no Supabase LOCAL
    `E2E_LOCAL_API=${API}`, `E2E_LOCAL_SR=${SR}`,
  ].join("\n") + "\n");
}
console.log("Supabase local pronto: equipa e família fictícias criadas.");
