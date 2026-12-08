// I-04 · Verificação da assinatura Stripe-Signature (HMAC-SHA256), com a Web
// Crypto (Deno e Node 20+), sem o SDK. Faz-se ANTES de ler o corpo como JSON.
// Formato do cabeçalho: "t=1700000000,v1=<hex>[,v1=<hex>][,v0=…]".
// Mensagem assinada: "<t>.<corpo cru>". Chave: o segredo whsec_… inteiro.

export const DEFAULT_TOLERANCE_S = 300;

function parseHeader(header: string): { t: number; v1: string[] } | null {
  let t = NaN;
  const v1: string[] = [];
  for (const part of header.split(",")) {
    const i = part.indexOf("=");
    if (i < 0) continue;
    const k = part.slice(0, i).trim();
    const v = part.slice(i + 1).trim();
    if (k === "t") t = Number(v);
    else if (k === "v1" && /^[0-9a-f]{64}$/i.test(v)) v1.push(v.toLowerCase());
  }
  if (!Number.isFinite(t) || v1.length === 0) return null;
  return { t, v1 };
}

async function hmacHex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Comparação em tempo constante (mesmo comprimento: hex de 64). */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyStripeSignature(
  rawBody: string,
  header: string | null | undefined,
  secret: string | null | undefined,
  nowSeconds: number = Math.floor(Date.now() / 1000),
  toleranceSeconds: number = DEFAULT_TOLERANCE_S,
): Promise<boolean> {
  if (!header || !secret) return false;
  const parsed = parseHeader(header);
  if (!parsed) return false;
  if (Math.abs(nowSeconds - parsed.t) > toleranceSeconds) return false;
  const expected = await hmacHex(secret, `${parsed.t}.${rawBody}`);
  return parsed.v1.some((sig) => safeEqual(sig, expected));
}

/** Para testes e para o setup: gera um cabeçalho válido. */
export async function signStripePayload(rawBody: string, secret: string, t: number): Promise<string> {
  return `t=${t},v1=${await hmacHex(secret, `${t}.${rawBody}`)}`;
}
