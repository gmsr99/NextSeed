import React from "react";

// Depois de cada publicação, os ficheiros JS antigos (com o hash no nome)
// deixam de existir no servidor. Quem tinha a app aberta, ou o service
// worker antigo ainda ativo, pede um ficheiro que já não há e o import
// falha com "Failed to fetch dynamically imported module". A solução é
// recarregar a página uma vez: o index.html novo aponta para os ficheiros
// certos. A marca no sessionStorage evita um ciclo de recarregamentos se o
// erro for outro (ex.: sem rede).

const RELOAD_KEY = "nexseed:chunk-reload";
const RELOAD_WINDOW_MS = 30_000;

const CHUNK_ERROR =
  /Failed to fetch dynamically imported module|error loading dynamically imported module|Importing a module script failed|Unable to preload CSS|Loading (CSS )?chunk|ChunkLoadError|is not a valid JavaScript MIME type/i;

export function isChunkLoadError(error: unknown): boolean {
  const message = error instanceof Error ? `${error.name} ${error.message}` : String(error ?? "");
  return CHUNK_ERROR.test(message);
}

/** Recarrega a página para apanhar a versão nova. Devolve false se já recarregou há pouco. */
export function reloadForNewVersion(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < RELOAD_WINDOW_MS) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    // Sem sessionStorage não há como evitar o ciclo: não recarregar.
    return false;
  }
  window.location.reload();
  return true;
}

/** React.lazy que, se o ficheiro da página já não existir, recarrega a app em vez de mostrar erro. */
export function lazyWithReload<T extends React.ComponentType<any>>( // eslint-disable-line @typescript-eslint/no-explicit-any
  factory: () => Promise<{ default: T }>,
) {
  return React.lazy(() =>
    factory().catch((error: unknown) => {
      if (isChunkLoadError(error) && reloadForNewVersion()) {
        // A página vai recarregar; fica em espera (mostra o loader) até lá.
        return new Promise<{ default: T }>(() => {});
      }
      throw error;
    }),
  );
}
