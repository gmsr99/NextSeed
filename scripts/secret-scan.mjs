#!/usr/bin/env node
// Procura segredos e dados pessoais nas linhas ACRESCENTADAS de um diff
// (equivalente simples ao gitleaks, que não está instalado nas máquinas da
// equipa). O repositório é público: nada disto pode entrar.
//
//   node scripts/secret-scan.mjs            diff do ramo atual contra o main
//   node scripts/secret-scan.mjs <base>     diff contra outra base
//
// Sai com 1 se encontrar alguma coisa (mostra o ficheiro e a regra, nunca o valor).
import { execFileSync } from "node:child_process";

const base = process.argv[2] ?? "main";
const diff = execFileSync("git", ["diff", "--unified=0", "--no-color", `${base}...HEAD`], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
  + execFileSync("git", ["diff", "--unified=0", "--no-color", "HEAD"], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

const RULES = [
  ["Stripe secret/restricted key", /\b(sk|rk)_(live|test)_[A-Za-z0-9]{16,}/],
  ["Stripe webhook secret", /\bwhsec_[A-Za-z0-9]{20,}/],
  ["Supabase access token", /\bsbp_[a-f0-9]{30,}/],
  ["Supabase secret key", /\bsb_secret_[A-Za-z0-9_-]{20,}/],
  ["JWT", /\beyJ[A-Za-z0-9_-]{15,}\.eyJ[A-Za-z0-9_-]{15,}\.[A-Za-z0-9_-]{10,}/],
  ["Google API key", /\bAIza[0-9A-Za-z_-]{35}\b/],
  ["Resend key", /\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{16,}/],
  ["Vercel token", /\bvercel_[A-Za-z0-9]{20,}/i],
  ["Private key", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ["Token do feed com valor", /\/calendar-feed\/[A-Za-z0-9_-]{40,}/],
];
// Emails: só os fictícios e os da equipa são aceites
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const EMAIL_OK = /(@exemplo\.invalid|@example\.(com|org)|@nexseed\.pt|noreply@anthropic\.com|@users\.noreply\.github\.com)$/i;

let file = "";
const hits = [];
for (const line of diff.split("\n")) {
  if (line.startsWith("+++ ")) { file = line.slice(6); continue; }
  if (!line.startsWith("+") || line.startsWith("+++")) continue;
  if (/package-lock\.json|bun\.lock|deno\.lock|database\.types\.ts|prod_schema\.sql/.test(file)) continue;
  for (const [name, re] of RULES) if (re.test(line)) hits.push(`${file}: ${name}`);
  for (const m of line.match(EMAIL) ?? []) if (!EMAIL_OK.test(m)) hits.push(`${file}: email que não é fictício nem da equipa`);
}

if (hits.length) {
  console.error(`✗ ${hits.length} possível(eis) segredo(s) ou dado(s) pessoal(ais):\n  ${[...new Set(hits)].join("\n  ")}`);
  process.exit(1);
}
console.log("✓ sem segredos nem emails pessoais no diff");
