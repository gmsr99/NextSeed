#!/usr/bin/env node
// Atualiza src/lib/database.types.ts com os tipos do esquema public da produção.
//   SUPABASE_ACCESS_TOKEN=$(security find-generic-password -s nexseed-supabase-token -w) npm run db:types
import { writeFileSync } from "node:fs";
const token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) { console.error("Falta SUPABASE_ACCESS_TOKEN."); process.exit(1); }
const ref = process.env.SUPABASE_PROJECT_REF ?? "lqznbdfgyeikeepxgeoo";
const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/types/typescript?included_schemas=public`, { headers: { Authorization: `Bearer ${token}` } });
if (!r.ok) { console.error(`Falhou (${r.status}).`); process.exit(1); }
const { types } = await r.json();
writeFileSync(new URL("../../src/lib/database.types.ts", import.meta.url), "// Gerado a partir do esquema public da produção (npm run db:types). Não editar à mão.\n" + types);
console.log("database.types.ts atualizado");
