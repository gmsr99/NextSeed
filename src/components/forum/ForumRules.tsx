// I-46 · As cinco regras do Fórum (doc 06 §8: regras visíveis e curtas).
import { FORUM_RULES } from "@/content/forum";

export default function ForumRules() {
  return (
    <ol className="space-y-2 text-sm">
      {FORUM_RULES.map((r, i) => (
        <li key={r.title} className="flex gap-2">
          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{i + 1}</span>
          <span>
            <span className="font-semibold text-foreground">{r.title}.</span>{" "}
            <span className="text-muted-foreground">{r.text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}
