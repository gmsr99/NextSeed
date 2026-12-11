#!/usr/bin/env node
// T-32: `npm audit --audit-level=high` com exceções com prazo.
// Falha se houver um alerta alto ou crítico que não esteja em
// scripts/audit-allowlist.json, ou cuja exceção já tenha passado o prazo.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

let raw;
try {
  raw = execFileSync("npm", ["audit", "--json"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
} catch (e) {
  raw = e.stdout; // npm audit sai com 1 quando encontra alertas
}
const report = JSON.parse(raw);
const { allow } = JSON.parse(readFileSync(new URL("./audit-allowlist.json", import.meta.url), "utf8"));
const today = new Date().toISOString().slice(0, 10);

const problems = [];
for (const [pkg, v] of Object.entries(report.vulnerabilities ?? {})) {
  for (const via of v.via ?? []) {
    if (typeof via !== "object") continue;
    if (via.severity !== "high" && via.severity !== "critical") continue;
    const id = String(via.url ?? "").split("/").pop();
    const ok = allow.find((a) => a.id === id);
    if (!ok) problems.push(`${pkg} (${via.severity}) ${via.url}: sem exceção`);
    else if (ok.until < today) problems.push(`${pkg} (${via.severity}) ${via.url}: exceção expirou a ${ok.until}`);
  }
}
if (problems.length) {
  console.error("npm audit: alertas altos ou críticos por resolver\n" + [...new Set(problems)].map((p) => "  - " + p).join("\n"));
  process.exit(1);
}
console.log(`npm audit: sem alertas altos ou críticos por resolver (${allow.length} exceções com prazo)`);
