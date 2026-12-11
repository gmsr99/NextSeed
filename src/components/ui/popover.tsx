import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";

import { cn } from "@/lib/utils";

// T-33 (achado do teste de teclado): como nas janelas (T-23,
// src/lib/escapeFallback.ts), o Escape às vezes não chega ao tratador do Radix
// e o popover (ex.: o calendário da data no Diário) ficava aberto. Reserva: se
// ninguém tratou o Escape (sem preventDefault), fecha. Funciona com e sem
// estado controlado por quem usa o componente.
const Popover = ({ open, defaultOpen, onOpenChange, ...props }: React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Root>) => {
  const [inner, setInner] = React.useState(defaultOpen ?? false);
  const controlled = open !== undefined;
  const value = controlled ? open : inner;
  const onChangeRef = React.useRef(onOpenChange);
  onChangeRef.current = onOpenChange;
  const set = React.useCallback((v: boolean) => {
    if (!controlled) setInner(v);
    onChangeRef.current?.(v);
  }, [controlled]);
  React.useEffect(() => {
    if (!value) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !e.isComposing) set(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [value, set]);
  return <PopoverPrimitive.Root open={value} onOpenChange={set} {...props} />;
};

const PopoverTrigger = PopoverPrimitive.Trigger;

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = "center", sideOffset = 4, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      className={cn(
        "z-50 w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        className,
      )}
      {...props}
    />
  </PopoverPrimitive.Portal>
));
PopoverContent.displayName = PopoverPrimitive.Content.displayName;

export { Popover, PopoverTrigger, PopoverContent };
