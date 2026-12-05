// Ajuda curta junto de um título ou de uma opção. Abre ao passar o rato e ao
// tocar (o Tooltip do Radix não abre ao toque, e a app usa-se no telemóvel).
import { useId, useRef, useState, type ReactNode } from "react";
import { Info } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export default function InfoTip({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const descId = useId();
  // Aberto pelo rato: o clique fixa em vez de fechar
  const hovered = useRef(false);
  // Depois de fechar, só volta a abrir pelo rato quando o ponteiro sair e
  // voltar a entrar (o browser gera passagens do rato quando o conteúdo muda
  // debaixo do ponteiro parado, e a ajuda reabria sozinha depois do Escape)
  const rearm = useRef(true);

  return (
    <>
    {/* Sempre no DOM, escondido: o leitor de ecrã lê a ajuda ao focar o botão */}
    <span id={descId} className="sr-only">{children}</span>
    <Popover
      open={open}
      onOpenChange={(v) => {
        // Escape, clique fora ou o próprio botão fecham sempre (também se o rato estiver por cima)
        if (!v) { hovered.current = false; rearm.current = false; }
        setOpen(v);
      }}
    >
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={`Ajuda: ${label}`}
          aria-describedby={descId}
          className={cn(
            "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full align-middle text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            className,
          )}
          // Aberto pelo rato: o clique fixa-o em vez de o fechar (só o clique; o Escape fecha)
          onClick={(e) => { if (hovered.current) { hovered.current = false; e.preventDefault(); } }}
          onPointerEnter={(e) => { if (e.pointerType === "mouse" && !open && rearm.current) { hovered.current = true; setOpen(true); } }}
          onPointerLeave={(e) => {
            if (e.pointerType !== "mouse") return;
            rearm.current = true;
            if (hovered.current) { hovered.current = false; setOpen(false); }
          }}
        >
          <Info className="h-4 w-4" aria-hidden />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="top"
        className="max-w-[calc(100vw-2rem)] p-3 text-sm font-normal leading-snug"
        onOpenAutoFocus={(e) => e.preventDefault()}
      >
        {children}
      </PopoverContent>
    </Popover>
    </>
  );
}
