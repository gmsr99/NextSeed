#!/usr/bin/env node
// Testes de base de dados num Postgres 17 local (sem Docker).
//
//   npm run db:test                          esquema da produção + testes
//   npm run db:test -- supabase/migrations/044_x.sql   … + migração(ões) a testar
//
// 1. Arranca um Postgres temporário (apagado no fim).
// 2. Aplica scripts/db-test/shim.sql (o mínimo do Supabase) e a fotografia do
//    esquema da produção (scripts/db-test/prod_schema.sql, só estrutura,
//    gerada por snapshot.mjs).
// 3. Aplica as migrações passadas como argumento, duas vezes cada (têm de ser
//    idempotentes).
// 4. Corre supabase/tests/*.test.sql, cada um numa transação desfeita no fim.
//    Um teste falha se lançar um erro (usar `assert ... ` via raise exception).
import EmbeddedPostgres from "embedded-postgres";
import { readFileSync, readdirSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => readFileSync(resolve(root, p), "utf8");
const migrations = process.argv.slice(2);
const dir = mkdtempSync(join(tmpdir(), "nexseed-pg-"));
const pg = new EmbeddedPostgres({ databaseDir: dir, user: "postgres", password: "local", port: 54329 + Math.floor(Math.random() * 500), persistent: false, initdbFlags: ["--encoding=UTF8", `--locale=${process.platform === "darwin" ? "en_US.UTF-8" : "C.UTF-8"}`], onLog: () => {}, onError: () => {} });

let failed = 0;
const step = async (client, label, sql) => {
  try {
    await client.query(sql);
    console.log(`  ✓ ${label}`);
  } catch (e) {
    failed++;
    console.log(`  ✗ ${label}\n    ${e.message}${e.where ? `\n    ${e.where.split("\n")[0]}` : ""}`);
  }
};

try {
  await pg.initialise();
  await pg.start();
  const client = pg.getPgClient();
  await client.connect();

  console.log("Esquema base");
  await step(client, "shim do Supabase", read("scripts/db-test/shim.sql"));
  if (!existsSync(resolve(root, "scripts/db-test/prod_schema.sql"))) throw new Error("Falta scripts/db-test/prod_schema.sql: correr snapshot.mjs");
  await step(client, "esquema da produção (fotografia)", read("scripts/db-test/prod_schema.sql"));

  if (migrations.length) console.log("Migrações (cada uma duas vezes)");
  for (const m of migrations) {
    const sql = read(m);
    await step(client, `${m} (1.ª vez)`, `begin;\n${sql}\ncommit;`);
    await step(client, `${m} (2.ª vez, idempotente)`, `begin;\n${sql}\ncommit;`);
  }

  const testsDir = resolve(root, "supabase/tests");
  const tests = existsSync(testsDir) ? readdirSync(testsDir).filter((f) => f.endsWith(".test.sql")).sort() : [];
  if (tests.length) console.log("Testes");
  for (const t of tests) {
    const sql = readFileSync(join(testsDir, t), "utf8");
    try {
      await client.query("begin");
      await client.query(sql);
      console.log(`  ✓ ${t}`);
    } catch (e) {
      failed++;
      console.log(`  ✗ ${t}\n    ${e.message}`);
    } finally {
      await client.query("rollback").catch(() => {});
      await client.query("reset role").catch(() => {});
    }
  }
  await client.end();
} catch (e) {
  failed++;
  console.error(e.message);
} finally {
  await pg.stop().catch(() => {});
  rmSync(dir, { recursive: true, force: true });
}
console.log(failed ? `\n${failed} falha(s)` : "\nTudo certo");
process.exit(failed ? 1 : 0);
