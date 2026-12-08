// I-04 · O que o setup.mjs tem de fazer no Stripe, calculado sem rede
// (testado com o vitest em src/lib/__tests__/stripeSetup.test.ts).

export const PRODUCT_ID = "nexseed_familia";
export const PRODUCT_NAME = "NexSeed · Família";
export const COUPON = {
  id: "ARRANQUE50",
  name: "Programa de arranque",
  percent_off: 50,
  duration: "repeating",
  duration_in_months: 3,
  max_redemptions: 20,
};

export const LOOKUP_KEYS = [1, 2, 3].flatMap((t) => ["mensal", "anual"].map((i) => `familia_${t}_${i}`));

const STRIPE_INTERVAL = { mensal: "month", anual: "year" };

/**
 * Valida o stripe.config.local.json. Os valores são em cêntimos (inteiros > 0).
 * Devolve a lista de erros (vazia = válido).
 */
export function validateConfig(cfg) {
  const errors = [];
  if (!cfg || typeof cfg !== "object") return ["o ficheiro não é um objeto JSON"];
  if (cfg.currency !== "eur") errors.push('currency tem de ser "eur"');
  const prices = cfg.prices ?? {};
  for (const key of LOOKUP_KEYS) {
    const v = prices[key];
    if (!Number.isInteger(v) || v <= 0) errors.push(`${key}: valor em cêntimos em falta (inteiro maior que 0)`);
  }
  for (const key of Object.keys(prices)) {
    if (!LOOKUP_KEYS.includes(key)) errors.push(`${key}: chave desconhecida`);
  }
  return errors;
}

/**
 * Para cada lookup_key: manter o preço que já existe, ou criar um novo (os
 * preços do Stripe não mudam de valor: cria-se outro e transfere-se a chave).
 * `existing` = preços ativos devolvidos pelo Stripe para estas chaves.
 */
export function planPrices(existing, cfg, productId = PRODUCT_ID) {
  const ops = [];
  for (const key of LOOKUP_KEYS) {
    const [, tier, interval] = key.split("_");
    const want = {
      lookup_key: key,
      unit_amount: cfg.prices[key],
      currency: cfg.currency,
      interval: STRIPE_INTERVAL[interval],
      tier: Number(tier),
    };
    const cur = existing.find((p) => p.lookup_key === key && p.active !== false);
    const same = cur
      && cur.unit_amount === want.unit_amount
      && cur.currency === want.currency
      && cur.recurring?.interval === want.interval
      && (typeof cur.product === "string" ? cur.product : cur.product?.id) === productId;
    if (same) ops.push({ op: "keep", key, id: cur.id });
    else ops.push({ op: "create", key, want, archive: cur?.id ?? null });
  }
  return ops;
}

/** O cupão não muda depois de criado: só avisa se for diferente. */
export function planCoupon(existing) {
  if (!existing) return { op: "create" };
  const diff = ["percent_off", "duration", "duration_in_months", "max_redemptions"]
    .filter((k) => existing[k] !== COUPON[k]);
  return diff.length ? { op: "differs", fields: diff } : { op: "keep" };
}

/** Chave certa para o modo pedido. Nunca live sem --live. */
export function checkKey(key, live) {
  if (!key) return "falta a chave";
  if (live && !key.startsWith("sk_live_") && !key.startsWith("rk_live_")) return "com --live a chave tem de ser live";
  if (!live && !(key.startsWith("sk_test_") || key.startsWith("rk_test_"))) return "sem --live só se aceitam chaves de teste";
  return null;
}

/** Corpo application/x-www-form-urlencoded no formato do Stripe (a[b][0]=…). */
export function form(obj, prefix = "", out = new URLSearchParams()) {
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined || v === null) continue;
    const name = prefix ? `${prefix}[${k}]` : k;
    if (Array.isArray(v)) v.forEach((item, i) => {
      if (item && typeof item === "object") form(item, `${name}[${i}]`, out);
      else out.append(`${name}[${i}]`, String(item));
    });
    else if (typeof v === "object") form(v, name, out);
    else out.append(name, String(v));
  }
  return out;
}
