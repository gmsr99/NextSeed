// I-47 · Texto de uma mensagem: só texto, com as ligações clicáveis.
// Sem HTML nem markdown (nada é interpretado), para não haver surpresas.
const URL_RE = /(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"»])/g;

export default function MessageBody({ text }: { text: string }) {
  const parts = text.split(URL_RE);
  return (
    <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <a key={i} href={part} target="_blank" rel="noopener noreferrer nofollow ugc" className="text-primary underline underline-offset-2">
            {part}
          </a>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </p>
  );
}
