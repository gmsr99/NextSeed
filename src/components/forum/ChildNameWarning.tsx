// I-47 fase B · "Escreveste o nome de uma criança. Queres trocar pela idade?"
// A verificação é feita aqui, no browser, com os nomes que a app já tem da
// própria família. Nada é enviado. Não impede publicar.
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useChildren } from "@/hooks/useChildren";
import { CHILD_NAME_WARNING, findChildNames, replaceChildNames } from "@/lib/childNameGuard";

export default function ChildNameWarning({ texts, onReplace }: {
  /** Os textos a verificar (ex.: título e corpo) */
  texts: string[];
  /** Recebe os textos com os nomes trocados pela idade, pela mesma ordem */
  onReplace: (replaced: string[]) => void;
}) {
  const { children } = useChildren();
  const kids = children.map((c) => ({ name: c.name, birth_date: c.birth_date }));
  const found = texts.some((t) => findChildNames(t, kids).length > 0);
  if (!found) return null;
  return (
    <div role="status" className="flex flex-col gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 sm:flex-row sm:items-center">
      <ShieldAlert className="h-4 w-4 shrink-0" />
      <span className="flex-1">{CHILD_NAME_WARNING}</span>
      <Button size="sm" variant="outline" type="button" onClick={() => onReplace(texts.map((t) => replaceChildNames(t, kids, new Date())))}>
        Trocar pela idade
      </Button>
    </div>
  );
}
