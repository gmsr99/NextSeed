// CORS das edge functions (T-32): só nexseed.pt, as pré-visualizações da
// Vercel deste projeto e o servidor local. As funções continuam a escrever o
// seu cabeçalho "*"; o invólucro troca-o pela origem de quem pede, se for
// permitida, ou tira-o (o browser recusa ler a resposta). Pedidos sem Origin
// (servidor a servidor, cron) não mudam. Sem Deno nem rede: testado no vitest.

const EXACT = new Set([
  "https://nexseed.pt",
  "https://www.nexseed.pt",
  "http://localhost:8080",
  "http://127.0.0.1:8080",
]);
// Pré-visualizações da Vercel do projeto next-seed, só da equipa do projeto
// (ex.: next-seed-<id>-gmsr44s-projects.vercel.app, next-seed-git-<ramo>-gmsr44s-projects.vercel.app)
const PREVIEW = /^https:\/\/next-?seed-[a-z0-9-]+-gmsr44s-projects\.vercel\.app$/;

export function isAllowedOrigin(origin: string | null | undefined): boolean {
  if (!origin) return false;
  return EXACT.has(origin) || PREVIEW.test(origin);
}

/** Cabeçalhos CORS para esta origem (sem Allow-Origin se não for permitida). */
export function corsHeadersFor(origin: string | null | undefined, base: Record<string, string> = {}): Headers {
  const h = new Headers(base);
  h.delete("Access-Control-Allow-Origin");
  if (origin && isAllowedOrigin(origin)) h.set("Access-Control-Allow-Origin", origin);
  h.append("Vary", "Origin");
  return h;
}

type Handler = (req: Request) => Response | Promise<Response>;

/** Envolve o handler de uma função e acerta o CORS da resposta. */
export function withCors(handler: Handler): Handler {
  return async (req) => {
    const res = await handler(req);
    const origin = req.headers.get("Origin");
    const h = new Headers(res.headers);
    h.delete("Access-Control-Allow-Origin");
    if (origin && isAllowedOrigin(origin)) h.set("Access-Control-Allow-Origin", origin);
    h.append("Vary", "Origin");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  };
}
