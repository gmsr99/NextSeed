// CUI-01 · "Para ti": cuidar de quem cuida.
// Três níveis, sempre com um caminho de volta:
//   /para-ti                      palavra da semana + percursos + "Quando é demais"
//   /para-ti/:percurso            as leituras do percurso, com o visto nas lidas
//   /para-ti/:percurso/:leitura   a leitura, "Li esta" e a seguinte
//   /para-ti/caixa-de-ferramentas a Caixa de ferramentas: leituras por etiqueta (I-54)
// I-54: as famílias só veem o conteúdo "revisto"; a equipa vê o "rascunho", com a etiqueta.
// Sem pontos, streaks, emblemas, notificações nem lembretes (spec §4).
import { useEffect } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Circle, HeartHandshake, LifeBuoy, Phone, Sprout, Wrench } from "lucide-react";
import AppLayout from "@/components/AppLayout";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { useIsTeamAdmin } from "@/hooks/useIsTeamAdmin";
import { useParaTiLidas } from "@/hooks/useParaTiLidas";
import { ETIQUETAS, type Estado, type Etiqueta, type Leitura, type Percurso } from "@/content/para-ti";
import {
  canSeeParaTi, palavraVistaKey, findPercurso, leituraUrl, palavraDaSemana, progresso, textoProgresso, PARA_TI_REVISTO,
  percursosVisiveis, leiturasPorEtiqueta, CAIXA_ID,
} from "@/lib/paraTi";

/** Etiqueta "Rascunho": só a equipa vê o que ainda não foi revisto. */
function Rascunho({ estado }: { estado: Estado }) {
  if (estado !== "rascunho") return null;
  return <span className="ml-2 inline-block rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 align-middle text-[11px] font-semibold text-amber-800">Rascunho</span>;
}

function marcarPalavraVista() {
  try { localStorage.setItem(palavraVistaKey(new Date()), "1"); } catch { /* sem armazenamento */ }
}

export default function ParaTi() {
  const { percurso: percursoId, leitura: leituraId } = useParams();
  const { isAdmin, isLoading } = useIsTeamAdmin();

  if (!isLoading && !canSeeParaTi(isAdmin)) {
    return (
      <AppLayout>
        <Alert className="mx-auto max-w-2xl">
          <AlertTitle>Para ti: em breve</AlertTitle>
          <AlertDescription>Estamos a preparar este espaço com cuidado. Avisamos quando estiver disponível.</AlertDescription>
        </Alert>
      </AppLayout>
    );
  }

  const equipa = isAdmin;
  const caixa = percursoId === CAIXA_ID;
  const percurso = percursoId && !caixa ? findPercurso(percursoId, equipa) : undefined;
  if (percursoId && !caixa && !percurso && !isLoading) return <Navigate to="/para-ti" replace />;
  const leitura = percurso && leituraId ? percurso.leituras.find((l) => l.id === leituraId) : undefined;
  if (percurso && leituraId && !leitura) return <Navigate to={`/para-ti/${percurso.id}`} replace />;

  return (
    <AppLayout>
      <div className="mx-auto max-w-2xl space-y-6 pb-10">
        {!PARA_TI_REVISTO && (
          <p className="rounded-xl border border-dashed px-4 py-2 text-xs text-muted-foreground">
            Só a equipa vê o "Para ti" enquanto os textos estão em revisão.
          </p>
        )}
        {caixa ? (
          <CaixaView equipa={equipa} />
        ) : leitura && percurso ? (
          <LeituraView percurso={percurso} leitura={leitura} />
        ) : percurso ? (
          <PercursoView percurso={percurso} />
        ) : (
          <Inicio equipa={equipa} />
        )}
      </div>
    </AppLayout>
  );
}

// ─── /para-ti ────────────────────────────────────────────────────────────────
function Inicio({ equipa }: { equipa: boolean }) {
  const { lidas } = useParaTiLidas();
  const palavra = palavraDaSemana(new Date(), undefined, equipa);
  // Abrir a página conta como ter visto a palavra: a linha do Início deixa de aparecer esta semana
  useEffect(() => { marcarPalavraVista(); }, []);

  return (
    <>
      <header>
        <h1 className="flex items-center gap-2 font-heading text-3xl font-bold text-foreground">
          <HeartHandshake className="h-7 w-7 text-primary" /> Para ti
        </h1>
        <p className="mt-1 text-muted-foreground">Cuidar de quem cuida. Leituras curtas, para ler ao teu ritmo.</p>
      </header>

      <section id="palavra" className="scroll-mt-20 rounded-2xl bg-primary/5 p-5 shadow-soft">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          <Sprout className="h-4 w-4" /> A palavra desta semana<Rascunho estado={palavra.estado} />
        </p>
        <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-foreground">
          {palavra.texto.map((t, i) => <p key={i}>{t}</p>)}
        </div>
        {palavra.leitura && (
          <Button asChild variant="link" className="mt-2 h-auto px-0">
            <Link to={leituraUrl(palavra.leitura, equipa)}>Ir mais fundo <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-heading text-lg font-semibold">Os teus percursos</h2>
        {percursosVisiveis(equipa).map((p) => (
          <Link
            key={p.id}
            to={`/para-ti/${p.id}`}
            className="block rounded-2xl border border-border/60 bg-card p-4 transition-colors hover:bg-muted/40"
          >
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <p className="font-semibold text-foreground">{p.titulo}<Rascunho estado={p.estado} /></p>
                <p className="mt-0.5 text-sm text-muted-foreground">{p.tensao}</p>
                <p className="mt-2 text-xs text-muted-foreground">{textoProgresso(progresso(p, lidas))}</p>
              </div>
              <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground" />
            </div>
          </Link>
        ))}
      </section>

      <Link
        to={`/para-ti/${CAIXA_ID}`}
        className="flex items-center gap-2 rounded-2xl border border-border/60 bg-card px-4 py-3 text-sm font-medium hover:bg-muted/40"
      >
        <Wrench className="h-4 w-4 text-primary" /> Caixa de ferramentas: leituras por tema
        <ArrowRight className="ml-auto h-4 w-4" />
      </Link>

      <Link
        to="/para-ti/cuidar-de-ti/quando-e-demais"
        className="flex items-center gap-2 rounded-2xl border border-dashed px-4 py-3 text-sm text-muted-foreground hover:bg-muted/40"
      >
        <LifeBuoy className="h-4 w-4" /> Quando é demais: onde pedir apoio
        <ArrowRight className="ml-auto h-4 w-4" />
      </Link>
    </>
  );
}

// ─── /para-ti/:percurso ──────────────────────────────────────────────────────
function PercursoView({ percurso }: { percurso: Percurso }) {
  const { lidas } = useParaTiLidas();
  return (
    <>
      <BackLink to="/para-ti">Para ti</BackLink>
      <header>
        <h1 className="font-heading text-2xl font-bold text-foreground">{percurso.titulo}<Rascunho estado={percurso.estado} /></h1>
        <p className="mt-1 text-muted-foreground">{percurso.tensao}</p>
        <p className="mt-2 text-xs text-muted-foreground">{textoProgresso(progresso(percurso, lidas))}</p>
      </header>
      {percurso.leituras.length === 0 && (
        <p className="rounded-xl border border-dashed px-4 py-3 text-sm text-muted-foreground">As leituras deste percurso estão a ser escritas.</p>
      )}
      <ol className="space-y-2">
        {percurso.leituras.map((l, i) => {
          const lida = lidas.has(l.id);
          const apoio = l.conta === false;
          return (
            <li key={l.id}>
              <Link
                to={`/para-ti/${percurso.id}/${l.id}`}
                className="flex items-center gap-3 rounded-xl border border-border/60 bg-card px-4 py-3 transition-colors hover:bg-muted/40"
              >
                {apoio ? (
                  <LifeBuoy className="h-5 w-5 shrink-0 text-muted-foreground" />
                ) : lida ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" aria-label="Lida" />
                ) : (
                  <Circle className="h-5 w-5 shrink-0 text-muted-foreground/50" aria-label="Por ler" />
                )}
                <span className={cn("flex-1", lida && "text-muted-foreground")}>
                  {apoio ? l.titulo : `${i + 1}. ${l.titulo}`}<Rascunho estado={l.estado} />
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          );
        })}
      </ol>
    </>
  );
}

// ─── /para-ti/caixa-de-ferramentas (I-54) ────────────────────────────────────
const isEtiqueta = (v: string | null): v is Etiqueta => !!v && (ETIQUETAS as readonly string[]).includes(v);

function CaixaView({ equipa }: { equipa: boolean }) {
  const { lidas } = useParaTiLidas();
  const [params, setParams] = useSearchParams();
  const atual = params.get("etiqueta");
  const etiqueta: Etiqueta = isEtiqueta(atual) ? atual : ETIQUETAS[0];
  const lista = leiturasPorEtiqueta(etiqueta, equipa);
  return (
    <>
      <BackLink to="/para-ti">Para ti</BackLink>
      <header>
        <h1 className="font-heading text-2xl font-bold text-foreground">Caixa de ferramentas</h1>
        <p className="mt-1 text-muted-foreground">Escolhe um tema e vê as leituras de todos os percursos sobre ele.</p>
      </header>
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Tema">
        {ETIQUETAS.map((e) => (
          <button
            key={e}
            type="button"
            role="radio"
            aria-checked={e === etiqueta}
            onClick={() => setParams({ etiqueta: e }, { replace: true })}
            className={cn("rounded-full border px-3 py-1 text-sm transition-colors",
              e === etiqueta ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted/40")}
          >
            {e}
          </button>
        ))}
      </div>
      {lista.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-3 text-sm text-muted-foreground">Ainda não há leituras sobre isto. Estão a chegar.</p>
      ) : (
        <ul className="space-y-2">
          {lista.map(({ percurso, leitura }) => (
            <li key={leitura.id}>
              <Link
                to={`/para-ti/${percurso.id}/${leitura.id}`}
                className="flex items-center gap-3 rounded-xl border border-border/60 bg-card px-4 py-3 transition-colors hover:bg-muted/40"
              >
                {lidas.has(leitura.id)
                  ? <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" aria-label="Lida" />
                  : <Circle className="h-5 w-5 shrink-0 text-muted-foreground/50" aria-label="Por ler" />}
                <span className="flex-1">
                  {leitura.titulo}<Rascunho estado={leitura.estado} />
                  <span className="block text-xs text-muted-foreground">{percurso.titulo}</span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// ─── /para-ti/:percurso/:leitura ─────────────────────────────────────────────
function LeituraView({ percurso, leitura }: { percurso: Percurso; leitura: Leitura }) {
  const { lidas, setLida, failed } = useParaTiLidas();
  const lida = lidas.has(leitura.id);
  const idx = percurso.leituras.findIndex((l) => l.id === leitura.id);
  const seguinte = percurso.leituras.slice(idx + 1).find((l) => l.conta !== false);
  const apoio = leitura.conta === false;

  useEffect(() => { window.scrollTo({ top: 0 }); }, [leitura.id]);

  return (
    <>
      <BackLink to={`/para-ti/${percurso.id}`}>{percurso.titulo}</BackLink>
      <article className="space-y-5 text-[15px] leading-relaxed text-foreground">
        <h1 className="font-heading text-2xl font-bold">{leitura.titulo}<Rascunho estado={leitura.estado} /></h1>

        <Bloco titulo="A ideia">{leitura.ideia}</Bloco>
        <Bloco titulo="Porque ajuda">{leitura.porque}</Bloco>

        {leitura.ferramenta && (
          <section>
            <h2 className="font-semibold">A ferramenta</h2>
            <ol className="mt-2 space-y-2">
              {leitura.ferramenta.map((f, i) => (
                <li key={i} className="flex gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">{i + 1}</span>
                  <span>{f}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        {leitura.sinais && (
          <section>
            <h2 className="font-semibold">Alguns sinais para levar a sério</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {leitura.sinais.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </section>
        )}

        {leitura.apoio && (
          <section>
            <h2 className="font-semibold">Onde pedir apoio</h2>
            <ul className="mt-2 space-y-2">
              {leitura.apoio.map((a) => (
                <li key={a.nome} className="rounded-xl border border-border/60 px-4 py-3">
                  {a.tel ? (
                    <a href={`tel:${a.tel}`} className="flex items-center gap-2 font-semibold text-primary hover:underline">
                      <Phone className="h-4 w-4" /> {a.nome}
                    </a>
                  ) : (
                    <p className="font-semibold">{a.nome}</p>
                  )}
                  <p className="text-sm text-muted-foreground">{a.detalhe}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        {leitura.experimenta && (
          <section className="rounded-xl bg-primary/5 px-4 py-3">
            <h2 className="font-semibold">Experimenta esta semana</h2>
            <p className="mt-1">{leitura.experimenta}</p>
          </section>
        )}

        <Bloco titulo={leitura.seNao.titulo?.replace(/\.$/, "") ?? "Se hoje não correu assim"}>{leitura.seNao.texto}</Bloco>

        <p className="border-l-2 border-primary/40 pl-4 font-heading text-lg italic">{leitura.frase}</p>

        {leitura.nota && <p className="text-sm text-muted-foreground">{leitura.nota}</p>}

        {leitura.inspiracao && (
          <p className="text-sm text-muted-foreground">Inspiração: {leitura.inspiracao}</p>
        )}
      </article>

      <div className="flex flex-wrap items-center gap-2 border-t pt-5">
        {!apoio && (
          <Button variant={lida ? "secondary" : "default"} onClick={() => setLida(leitura.id, !lida)} aria-pressed={lida}>
            <Check className="mr-1.5 h-4 w-4" /> {lida ? "Lida" : "Li esta"}
          </Button>
        )}
        {seguinte ? (
          <Button asChild variant="ghost">
            <Link to={`/para-ti/${percurso.id}/${seguinte.id}`}>Seguinte: {seguinte.titulo} <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        ) : (
          <Button asChild variant="ghost">
            <Link to="/para-ti">Voltar ao Para ti <ArrowRight className="ml-1 h-4 w-4" /></Link>
          </Button>
        )}
      </div>
      {failed && <p className="text-sm text-muted-foreground">Não conseguimos guardar o visto agora. Tenta outra vez daqui a pouco.</p>}
    </>
  );
}

function Bloco({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="font-semibold">{titulo}</h2>
      <p className="mt-1">{children}</p>
    </section>
  );
}

function BackLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
      <ArrowLeft className="h-4 w-4" /> {children}
    </Link>
  );
}
