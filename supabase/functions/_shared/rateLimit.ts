// Limite de pedidos simples, em memória de cada instância da função (janela
// fixa). Não substitui um limite na BD: trava rajadas baratas antes de irem à
// base de dados. Sem Deno nem rede (testado com o vitest).

export interface RateLimiter {
  /** true = pode seguir; false = passou o limite nesta janela */
  take(key: string, now?: number): boolean;
}

export function createRateLimiter(limit: number, windowMs: number, maxKeys = 5000): RateLimiter {
  const hits = new Map<string, { start: number; count: number }>();
  return {
    take(key, now = Date.now()) {
      const cur = hits.get(key);
      if (!cur || now - cur.start >= windowMs) {
        if (hits.size >= maxKeys) {
          // limpar as janelas fechadas; se não chegar, esquecer as mais antigas
          for (const [k, v] of hits) if (now - v.start >= windowMs) hits.delete(k);
          if (hits.size >= maxKeys) hits.delete(hits.keys().next().value as string);
        }
        hits.set(key, { start: now, count: 1 });
        return true;
      }
      cur.count++;
      return cur.count <= limit;
    },
  };
}
