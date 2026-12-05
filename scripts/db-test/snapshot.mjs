#!/usr/bin/env node
// Atualiza scripts/db-test/prod_schema.sql com a estrutura do esquema public da
// produção (sem dados). Só leituras, pela API de gestão do Supabase.
//
//   SUPABASE_ACCESS_TOKEN=$(security find-generic-password -s nexseed-supabase-token -w) npm run db:snapshot
//
// O token nunca é escrito em ficheiro nem em log.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const token = process.env.SUPABASE_ACCESS_TOKEN;
const ref = process.env.SUPABASE_PROJECT_REF ?? "lqznbdfgyeikeepxgeoo";
if (!token) {
  console.error("Falta SUPABASE_ACCESS_TOKEN (ver CLAUDE.md, Acesso ao Supabase).");
  process.exit(1);
}
const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query/read-only`, {
  method: "POST",
  headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
  body: JSON.stringify({ query: readFileSync(resolve(here, "snapshot.sql"), "utf8") }),
});
if (!res.ok) {
  console.error(`Falhou (${res.status}).`);
  process.exit(1);
}
const [{ ddl }] = await res.json();
const header = `-- Estrutura do esquema public da produção (${ref}), sem dados.\n-- Gerado por scripts/db-test/snapshot.mjs a ${new Date().toISOString().slice(0, 10)}. Não editar à mão.\n\n`;
// As funções saem por ordem alfabética: uma pode chamar outra que só aparece
// mais abaixo (ex.: forum_* → is_team_admin). Como no pg_dump, não se valida o
// corpo das funções ao carregar a fotografia; volta a validar-se no fim, para
// as migrações testadas a seguir serem verificadas por inteiro.
const guard = "set check_function_bodies = off;\n\n";
const unguard = "\nreset check_function_bodies;\n";
writeFileSync(resolve(here, "prod_schema.sql"), header + guard + ddl + "\n" + unguard);
console.log(`prod_schema.sql: ${ddl.split("\n").length} linhas`);
