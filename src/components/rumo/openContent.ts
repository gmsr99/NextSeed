// P-46: contexto para abrir o painel do conteúdo a partir de qualquer vista.
import { createContext, useContext } from "react";

export interface PanelContent {
  id: string;
  content: string;
  discipline: string;
  domain?: string | null;
}

export const OpenContext = createContext<((c: PanelContent) => void) | null>(null);

/** Abre o painel; null quando não há uma criança única escolhida (ex.: "A família"). */
export const useOpenContent = () => useContext(OpenContext);
