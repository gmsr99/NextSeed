// I-45: em que invólucro está a página (NexSeed ou Financinhas). Dado pelo
// AppLayout a partir de shellFor (lib/spaces.ts); as páginas comuns (Crianças,
// Definições, ajuda) perguntam aqui em vez de repetirem a regra.
import { createContext, useContext } from "react";
import type { Space } from "@/lib/spaces";

export const ShellContext = createContext<Space>("nexseed");

export const useCurrentShell = (): Space => useContext(ShellContext);
