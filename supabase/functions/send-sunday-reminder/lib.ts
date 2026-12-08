// Peças do lembrete de domingo sem dependências do Deno, para poderem ser testadas.

/** Papel escrito no JWT. Só serve para rejeitar cedo: não prova que o token é verdadeiro. */
export function jwtRole(token: string): string | null {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const role = JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, "="))).role;
    return typeof role === "string" ? role : null;
  } catch {
    return null;
  }
}

/**
 * O pedido vem do servidor (cron)? O Supabase tem dois formatos da chave de
 * serviço ao mesmo tempo: a função recebe a nova (sb_secret…), mas o cron tem
 * de usar a antiga em JWT, porque é a que o verify_jwt aceita. Comparar as duas
 * por igualdade recusa sempre. Um JWT diferente é confirmado junto do Auth, que
 * só abre a lista de utilizadores a uma chave de serviço válida.
 */
export async function isServiceCaller(
  token: string, serviceKey: string, supabaseUrl: string, doFetch: typeof fetch = fetch,
): Promise<boolean> {
  if (!token) return false;
  if (token === serviceKey) return true;
  if (jwtRole(token) !== "service_role") return false;
  try {
    const res = await doFetch(`${supabaseUrl}/auth/v1/admin/users?page=1&per_page=1`, {
      headers: { apikey: token, Authorization: `Bearer ${token}` },
    });
    await res.body?.cancel();
    return res.ok;
  } catch {
    return false;
  }
}

type Page<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>;

/**
 * Lê a tabela toda, página a página (a API devolve no máximo 1000 linhas).
 * Lança erro se uma página falhar: com dados a menos, o lembrete podia ir para
 * quem o desligou ou para quem já tem plano.
 */
export async function fetchAll<T>(page: (from: number, to: number) => Page<T>, size = 1000): Promise<T[]> {
  const all: T[] = [];
  for (let from = 0; ; from += size) {
    const { data, error } = await page(from, from + size - 1);
    if (error) throw new Error(error.message);
    all.push(...(data ?? []));
    if ((data ?? []).length < size) return all;
  }
}

/**
 * I-47 fase B · Linha do Fórum no lembrete de domingo: só com novidades
 * (forum_unread_count_for já devolve 0 se o Fórum estiver fechado e a pessoa
 * não for da equipa). Sem títulos nem nomes: só o número.
 */
export function forumLine(n: number, siteUrl: string): string {
  if (!Number.isInteger(n) || n <= 0) return "";
  const what = n === 1 ? "1 conversa que seguem tem respostas novas" : `${n} conversas que seguem têm respostas novas`;
  return `<p style="margin-top:20px;">💬 No Fórum, ${what}. <a href="${siteUrl}/forum" style="color:#2D4A2D;">Ver no Fórum</a></p>`;
}
