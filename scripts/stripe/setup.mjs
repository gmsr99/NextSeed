#!/usr/bin/env node
// I-04 · Configuração do Stripe como código. Idempotente: pode correr-se
// quantas vezes for preciso; só cria o que falta e só muda o que mudou.
//
//   node scripts/stripe/setup.mjs            modo TESTE (chave nexseed-stripe-test-key)
//   node scripts/stripe/setup.mjs --dry-run  mostra o que faria, sem escrever no Stripe
//   node scripts/stripe/setup.mjs --live     modo LIVE (chave nexseed-stripe-live-key);
//                                            só no dia de ligar, ver docs/STRIPE_LIGAR.md
//
// Cria ou atualiza: o produto "NexSeed · Família"; os 6 preços com lookup_key
// (familia_{1,2,3}_{mensal,anual}); o cupão ARRANQUE50 (50 %, 3 meses, 20
// vagas); a configuração do Customer Portal.
//
// Os valores em euros NÃO estão no repositório (é público): lêem-se de
// stripe.config.local.json (no .gitignore). Modelo: stripe.config.example.json.
// A chave lê-se da Keychain do macOS; nunca é escrita em ficheiros nem no ecrã.
import { execFileSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { COUPON, LOOKUP_KEYS, PRODUCT_ID, PRODUCT_NAME, checkKey, form, planCoupon, planPrices, validateConfig } from "./plan.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const args = new Set(process.argv.slice(2));
const live = args.has("--live");
const dryRun = args.has("--dry-run");
const SITE = "https://nexseed.pt";

function fail(msg) {
  console.error(`✗ ${msg}`);
  process.exit(1);
}

// 1. Valores
const cfgPath = resolve(root, "stripe.config.local.json");
if (!existsSync(cfgPath)) fail("falta stripe.config.local.json (copiar de stripe.config.example.json e preencher os valores em cêntimos)");
let cfg;
try { cfg = JSON.parse(readFileSync(cfgPath, "utf8")); } catch { fail("stripe.config.local.json não é JSON válido"); }
const cfgErrors = validateConfig(cfg);
if (cfgErrors.length) fail(`stripe.config.local.json:\n  - ${cfgErrors.join("\n  - ")}`);

// 2. Chave
const service = live ? "nexseed-stripe-live-key" : "nexseed-stripe-test-key";
let key = "";
try {
  key = execFileSync("security", ["find-generic-password", "-s", service, "-w"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
} catch { /* sem chave */ }
if (!key && dryRun) {
  console.log(`(sem chave ${service}: --dry-run mostra só o plano a partir de um Stripe vazio)`);
} else {
  const keyErr = checkKey(key, live);
  if (keyErr) fail(`${service}: ${keyErr}`);
}

async function stripe(method, path, body) {
  if (!key) return method === "GET" ? { data: [] } : {};
  if (dryRun && method !== "GET") {
    console.log(`  [dry-run] ${method} ${path}`);
    return {};
  }
  const res = await fetch(`https://api.stripe.com${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
      "Stripe-Version": "2024-06-20",
    },
    body: body ? form(body).toString() : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (res.status === 404) return null;
  if (!res.ok) fail(`${method} ${path}: ${json?.error?.message ?? res.status}`);
  return json;
}

console.log(`Stripe · modo ${live ? "LIVE" : "teste"}${dryRun ? " (dry-run)" : ""}`);

// 3. Produto
const product = await stripe("GET", `/v1/products/${PRODUCT_ID}`);
if (!product || !product.id) {
  await stripe("POST", "/v1/products", { id: PRODUCT_ID, name: PRODUCT_NAME, metadata: { nexseed: "1" } });
  console.log(`  + produto ${PRODUCT_ID}`);
} else {
  await stripe("POST", `/v1/products/${PRODUCT_ID}`, { name: PRODUCT_NAME, active: true });
  console.log(`  = produto ${PRODUCT_ID}`);
}

// 4. Preços
const q = LOOKUP_KEYS.map((k) => `lookup_keys[]=${encodeURIComponent(k)}`).join("&");
const existing = (await stripe("GET", `/v1/prices?active=true&limit=20&${q}`))?.data ?? [];
for (const op of planPrices(existing, cfg)) {
  if (op.op === "keep") { console.log(`  = preço ${op.key}`); continue; }
  await stripe("POST", "/v1/prices", {
    product: PRODUCT_ID,
    currency: op.want.currency,
    unit_amount: op.want.unit_amount,
    recurring: { interval: op.want.interval },
    lookup_key: op.key,
    transfer_lookup_key: true,
    tax_behavior: "inclusive",
    metadata: { tier: String(op.want.tier), nexseed: "1" },
  });
  if (op.archive) await stripe("POST", `/v1/prices/${op.archive}`, { active: false });
  console.log(`  + preço ${op.key}${op.archive ? " (substitui o anterior, arquivado)" : ""}`);
}

// 5. Cupão do programa de arranque
const coupon = await stripe("GET", `/v1/coupons/${COUPON.id}`);
const couponPlan = planCoupon(coupon && coupon.id ? coupon : null);
if (couponPlan.op === "create") {
  await stripe("POST", "/v1/coupons", { ...COUPON, metadata: { nexseed: "1" } });
  console.log(`  + cupão ${COUPON.id}`);
} else if (couponPlan.op === "differs") {
  console.log(`  ! cupão ${COUPON.id} existe com outros valores (${couponPlan.fields.join(", ")}). Os cupões não mudam: apagar no Stripe e correr de novo, se for para corrigir.`);
} else {
  console.log(`  = cupão ${COUPON.id}`);
}

// 6. Customer Portal (mudar cartão, ver recibos, cancelar no fim do período)
const portal = {
  business_profile: {
    headline: "NexSeed: o vosso plano. Cancelas quando quiseres; os teus registos ficam sempre contigo.",
    privacy_policy_url: `${SITE}/privacidade`,
    terms_of_service_url: `${SITE}/termos`,
  },
  default_return_url: `${SITE}/settings`,
  features: {
    customer_update: { enabled: true, allowed_updates: ["email", "address", "tax_id"] },
    invoice_history: { enabled: true },
    payment_method_update: { enabled: true },
    subscription_cancel: { enabled: true, mode: "at_period_end", cancellation_reason: { enabled: true, options: ["too_expensive", "unused", "missing_features", "other"] } },
  },
  metadata: { nexseed: "1" },
};
const configs = (await stripe("GET", "/v1/billing_portal/configurations?limit=20"))?.data ?? [];
const mine = configs.find((c) => c.metadata?.nexseed === "1") ?? configs.find((c) => c.is_default);
if (mine) {
  await stripe("POST", `/v1/billing_portal/configurations/${mine.id}`, portal);
  console.log(`  = Customer Portal`);
} else {
  await stripe("POST", "/v1/billing_portal/configurations", portal);
  console.log(`  + Customer Portal`);
}

console.log("Feito. Correr outra vez não cria duplicados.");
