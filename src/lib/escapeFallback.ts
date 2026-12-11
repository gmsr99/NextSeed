// T-23 · Escape de reserva para as janelas (Dialog e Sheet do Radix).
//
// O Radix decide no render se a janela é a "camada de cima" e só atualiza o
// tratador do Escape depois de dois efeitos em cadeia (registar a camada →
// novo render → atualizar a referência do tratador). Com a página ocupada
// (animação de abertura, dados a chegar), um Escape logo a seguir a abrir cai
// no tratador antigo e é ignorado: a janela fica aberta (metade das vezes no
// teste do painel do Rumo do ano, também em nexseed.pt). A versão 1.2 do
// Radix tem a mesma lógica.
//
// A reserva escuta o Escape na fase de bolha. Quando o Radix o trata, faz
// preventDefault e a reserva não faz nada. Só atua se ninguém o tratou, se esta
// janela é a de cima (a última aberta no DOM) e se não há uma ajuda, menu ou
// lista aberta por cima (essas fecham primeiro, pelo próprio Radix).
import type React from "react";
import { useEffect, type RefObject } from "react";

export function isTopOpenDialog(el: HTMLElement, doc: Document = document): boolean {
  const open = [...doc.querySelectorAll<HTMLElement>('[role="dialog"][data-state="open"], [role="alertdialog"][data-state="open"]')];
  return open.length > 0 && open[open.length - 1] === el;
}

export function shouldFallbackClose(e: KeyboardEvent, el: HTMLElement | null, doc: Document = document): boolean {
  if (e.key !== "Escape" || e.defaultPrevented || e.isComposing) return false;
  if (!el || el.getAttribute("data-state") !== "open") return false;
  if (!isTopOpenDialog(el, doc)) return false;
  // uma ajuda (popover), menu ou lista aberta por cima fecha primeiro
  if (doc.querySelector("[data-radix-popper-content-wrapper]")) return false;
  return true;
}

export function useEscapeFallback(contentRef: RefObject<HTMLElement>, closeRef: RefObject<HTMLElement>) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (shouldFallbackClose(e, contentRef.current)) closeRef.current?.click();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [contentRef, closeRef]);
}

/** Junta a ref de quem usa o componente com a nossa. */
export function mergeRefs<T>(...refs: (React.Ref<T> | undefined)[]): React.RefCallback<T> {
  return (value) => {
    for (const r of refs) {
      if (typeof r === "function") r(value);
      else if (r) (r as React.MutableRefObject<T | null>).current = value;
    }
  };
}
