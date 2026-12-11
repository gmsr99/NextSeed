// Importar o histórico de aulas feitas antes da app (FIN_10 passo 4).
// O ficheiro tem dados reais: entra só por aqui, nunca pelo repositório.
// I-42: os níveis são propostas (aceitar um a um ou todos). I-43: a mesma aula
// noutra data pergunta se é para substituir. I-41: os sinais "o que observar"
// entram por confirmar. I-44: quando falha, "Descarregar exemplo".
import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Download, Loader2 } from "lucide-react";
import { EXEMPLO_IMPORTACAO, parseImport, planImport, type ImportBundle } from "@/lib/financinhas/importer";
import type { FinLesson, FinSignal } from "@/lib/types";
import type { useFinancinhas } from "@/hooks/useFinancinhas";

type Importer = ReturnType<typeof useFinancinhas>["importHistory"];
type ConflictChoice = "ignorar" | "substituir" | "juntar";

const fmt = (d: string | null) => (d ? d.split("-").reverse().join("/") : "sem data");

function downloadExample() {
  const blob = new Blob([JSON.stringify(EXEMPLO_IMPORTACAO, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "exemplo-historico-financinhas.json";
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function ImportDialog({ open, onOpenChange, kids, existing, existingSignals = [], withPhoto = new Set(), importer, onDone }: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  kids: { id: string; name: string }[];
  existing: FinLesson[];
  existingSignals?: FinSignal[];
  /** Crianças que já têm fotografia de níveis (os níveis do ficheiro não entram) */
  withPhoto?: Set<string>;
  importer: Importer;
  onDone: (msg: string) => void;
}) {
  const [text, setText] = useState("");
  const [bundle, setBundle] = useState<ImportBundle | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mapping, setMapping] = useState<Record<string, string>>({});
  /** I-42: níveis aceites (índice na lista da pré-visualização) */
  const [accepted, setAccepted] = useState<Set<number>>(new Set());
  /** I-43: o que fazer com cada aula que já existe noutra data */
  const [choices, setChoices] = useState<Record<number, ConflictChoice>>({});

  const preview = useMemo(() => {
    if (!bundle) return null;
    const m = Object.fromEntries(bundle.keys.map((k) => [k, mapping[k] && mapping[k] !== "none" ? mapping[k] : null]));
    return planImport(bundle, m, existing, existingSignals);
  }, [bundle, mapping, existing, existingSignals]);

  const read = () => {
    try {
      const b = parseImport(text);
      setBundle(b);
      setError(null);
      setMapping(Object.fromEntries(b.keys.map((k) => [k, "none"])));
      setAccepted(new Set());
      setChoices({});
    } catch (e) {
      setBundle(null);
      setError((e as Error).message);
    }
  };

  const reset = () => { setText(""); setBundle(null); setError(null); setMapping({}); setAccepted(new Set()); setChoices({}); };
  const nameOf = (id: string) => kids.find((c) => c.id === id)?.name.split(" ")[0] ?? "";

  const levelsOpen = preview?.levels.map((l, i) => ({ l, i, blocked: withPhoto.has(l.child_id) })) ?? [];
  const acceptable = levelsOpen.filter((x) => !x.blocked);
  const allAccepted = acceptable.length > 0 && acceptable.every((x) => accepted.has(x.i));
  const toggle = (i: number, on: boolean) => setAccepted((prev) => { const n = new Set(prev); if (on) n.add(i); else n.delete(i); return n; });

  const toSave = preview && {
    lessons: [...preview.lessons, ...preview.conflicts.filter((_, i) => choices[i] === "juntar").map((c) => c.lesson)],
    replace: preview.conflicts.filter((_, i) => choices[i] === "substituir"),
    levels: preview.levels.filter((_, i) => accepted.has(i)),
    signals: preview.signals,
  };
  const nothing = !toSave || (toSave.lessons.length + toSave.replace.length + toSave.levels.length + toSave.signals.length === 0);

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Importar histórico de aulas</DialogTitle>
          <DialogDescription>
            Para aulas feitas antes da app. Escolhe o ficheiro JSON do histórico (ou cola o conteúdo). Nada é gravado sem veres a lista primeiro: as aulas que já existem ficam como estão e os níveis só entram se os aceitares.
          </DialogDescription>
        </DialogHeader>

        {!bundle ? (
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <Label htmlFor="imp-file" className="cursor-pointer rounded-md border px-3 py-2 text-sm hover:bg-muted">Escolher ficheiro .json</Label>
              <input
                id="imp-file"
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  setText(await f.text());
                  setError(null);
                  e.target.value = "";
                }}
              />
              <span className="text-xs text-muted-foreground">ou cola o conteúdo abaixo</span>
            </div>
            <Label htmlFor="imp-text">Conteúdo do ficheiro</Label>
            <Textarea id="imp-text" rows={10} value={text} onChange={(e) => setText(e.target.value)} className="font-mono text-xs" placeholder='{ "criancas": [ { "key": "C1", "aulas": [ … ] } ] }' />
            {error && (
              <div role="alert" className="space-y-2 rounded-md border border-destructive/30 bg-destructive/5 p-3">
                <p className="text-sm text-destructive">{error}</p>
                <p className="text-xs text-muted-foreground">Um ficheiro de exemplo mostra a forma que a importação aceita.</p>
                <Button variant="outline" size="sm" className="gap-2" onClick={downloadExample}>
                  <Download className="h-4 w-4" aria-hidden /> Descarregar exemplo
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm">
              Encontrei {bundle.lessons.length} aulas, {bundle.levels.length} níveis e {bundle.signals.length} sinais. A que criança corresponde cada identificador do ficheiro?
            </p>
            {bundle.keys.map((k) => (
              <div key={k} className="flex items-center gap-3">
                <span className="text-sm font-mono w-24">{k}</span>
                <Select value={mapping[k] ?? "none"} onValueChange={(v) => { setMapping({ ...mapping, [k]: v }); setAccepted(new Set()); setChoices({}); }}>
                  <SelectTrigger className="w-56" aria-label={`Criança para ${k}`}><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Não importar</SelectItem>
                    {kids.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            ))}
            {preview && (
              <div className="space-y-3">
                <div className="rounded-lg border p-3 space-y-1 text-sm max-h-56 overflow-y-auto">
                  <p className="font-medium">Aulas que vão entrar</p>
                  {preview.lessons.length === 0 && <p className="text-muted-foreground">Nenhuma aula nova.</p>}
                  {preview.lessons.map((l, i) => (
                    <p key={i}>{nameOf(l.child_id)} · {l.given_on ? fmt(l.given_on) : "sem data (fica por dar)"} · {l.title}{l.discovery_mode ? ` · ${l.discovery_mode}` : ""}</p>
                  ))}
                  {preview.skipped > 0 && <p className="text-muted-foreground">{preview.skipped} já existia{preview.skipped === 1 ? "" : "m"}: ficam como estão.</p>}
                </div>

                {preview.conflicts.length > 0 && (
                  <div className="rounded-lg border border-amber-300/60 bg-amber-50/60 p-3 space-y-2 text-sm dark:bg-amber-950/20">
                    <p className="font-medium">Já existe uma aula com o mesmo título noutra data</p>
                    {preview.conflicts.map((c, i) => (
                      <div key={i} className="flex flex-wrap items-center gap-2">
                        <span className="flex-1 min-w-[12rem]">{nameOf(c.lesson.child_id)} · {c.lesson.title}: na app {fmt(c.existing.given_on)}, no ficheiro {fmt(c.lesson.given_on)}</span>
                        <Select value={choices[i] ?? "ignorar"} onValueChange={(v) => setChoices({ ...choices, [i]: v as ConflictChoice })}>
                          <SelectTrigger className="w-52" aria-label={`O que fazer com ${c.lesson.title}`}><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="ignorar">Deixar como está</SelectItem>
                            <SelectItem value="substituir">Substituir pela do ficheiro</SelectItem>
                            <SelectItem value="juntar">Guardar as duas</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    ))}
                  </div>
                )}

                {levelsOpen.length > 0 && (
                  <div className="rounded-lg border p-3 space-y-2 text-sm max-h-64 overflow-y-auto">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium">Níveis propostos</p>
                      {acceptable.length > 0 && (
                        <Button variant="outline" size="sm" onClick={() => setAccepted(allAccepted ? new Set() : new Set(acceptable.map((x) => x.i)))}>
                          {allAccepted ? "Tirar todos" : "Aceitar todos"}
                        </Button>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">Os níveis sobem por observação. Aceita só os que reconheces na criança hoje; os outros ficam de fora.</p>
                    {levelsOpen.map(({ l, i, blocked }) => (
                      <label key={i} className="flex items-start gap-2">
                        <Checkbox checked={accepted.has(i)} disabled={blocked} onCheckedChange={(v) => toggle(i, v === true)} aria-label={`Aceitar ${l.skill_code} nível ${l.level}`} />
                        <span className={blocked ? "text-muted-foreground" : ""}>
                          {nameOf(l.child_id)} · {l.skill_code} nível {l.level} · {fmt(l.observed_on)}{l.note ? ` · ${l.note}` : ""}
                          {blocked && " (já tem fotografia: não entra)"}
                        </span>
                      </label>
                    ))}
                  </div>
                )}

                {preview.signals.length > 0 && (
                  <div className="rounded-lg border p-3 space-y-1 text-sm max-h-48 overflow-y-auto">
                    <p className="font-medium">Sinais para observar (ficam por confirmar)</p>
                    {preview.signals.map((x, i) => (
                      <p key={i}>{nameOf(x.child_id)} · {x.skill_code}{x.target_level ? ` → ${x.target_level}` : ""} · {x.description}</p>
                    ))}
                  </div>
                )}

                {bundle.warnings.length > 0 && (
                  <div className="space-y-0.5">
                    {bundle.warnings.map((w) => <p key={w} className="text-xs text-muted-foreground">{w}</p>)}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <DialogFooter>
          {bundle && <Button variant="ghost" onClick={() => setBundle(null)}>Voltar</Button>}
          {!bundle ? (
            <Button disabled={!text.trim()} onClick={read}>Ler</Button>
          ) : (
            <Button
              disabled={importer.isPending || nothing}
              onClick={() => toSave && importer.mutate(toSave, {
                onSuccess: (r) => {
                  const parts = [`${r.lessons} aulas`, r.replaced ? `${r.replaced} substituídas` : "", `${r.levels} níveis`, r.signals ? `${r.signals} sinais por confirmar` : ""].filter(Boolean);
                  onDone(`Importado: ${parts.join(", ")}.`);
                  reset();
                  onOpenChange(false);
                },
                onError: (e) => setError((e as Error).message),
              })}
            >
              {importer.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />} Importar
            </Button>
          )}
        </DialogFooter>
        {bundle && error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </DialogContent>
    </Dialog>
  );
}
