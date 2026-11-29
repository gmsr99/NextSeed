import { useState, useMemo } from "react";
import AppLayout from "@/components/AppLayout";
import { motion, AnimatePresence } from "framer-motion";
import {
  missions,
  ageGroupLabels,
  benefitLabels,
  benefitColors,
  type AgeGroup,
  type MissionType,
  type MissionMode,
  type Mission,
} from "@/lib/worldMissionsContent";
import { useWorldMissions } from "@/hooks/useWorldMissions";
import { PATH_STEPS, distinctMissions, nextStep, stepAfterCompleting, stepFor } from "@/lib/missionPath";
import { useChildren } from "@/hooks/useChildren";
import { ReflectionDialog } from "@/components/ReflectionDialog";
import { toast } from "@/hooks/use-toast";
import { Clock, Users, Home, TreePine, CheckCircle2, ChevronRight } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// I-29 (versão mínima, D-027 e D-028): sem pontos, níveis por pontos nem
// prémios. Fica o catálogo, a reflexão e o caminho da criança em palavras.
// Ponte até janeiro (29 nov): o caminho de títulos volta, a subir com missões
// diferentes feitas e conversadas (src/lib/missionPath.ts), sem números.
// As tabelas mission_rewards e reward_redemptions ficam na BD, sem uso.
const NOTICE_KEY = "nexseed:missoes-sem-premios-visto";

// ─── Filter chip ──────────────────────────────────────────────
const FilterChip = ({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) => (
  <button
    onClick={onClick}
    className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${
      active
        ? "bg-foreground text-background border-foreground shadow-sm"
        : "bg-card text-muted-foreground border-border hover:border-foreground/30 hover:text-foreground"
    }`}
  >
    {children}
  </button>
);

// ─── Mission Card ─────────────────────────────────────────────
const MissionCard = ({
  mission,
  index,
  completed,
  onStart,
}: {
  mission: Mission;
  index: number;
  completed: boolean;
  onStart: (m: Mission) => void;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay: index * 0.04 }}
    className={`bg-card border rounded-2xl p-5 shadow-card hover:shadow-elevated transition-all duration-300 flex flex-col gap-4 relative overflow-hidden ${
      completed ? "border-green-200 bg-green-50/30" : "border-border"
    }`}
  >
    {completed && (
      <div className="absolute top-3 right-3">
        <CheckCircle2 className="h-5 w-5 text-green-500" />
      </div>
    )}

    {/* Top row */}
    <div className="flex items-start gap-3">
      <span className={`text-3xl leading-none mt-0.5 ${completed ? "grayscale-0" : ""}`}>
        {mission.icon}
      </span>
      <div className="flex-1 min-w-0 pr-6">
        <h3 className="font-heading font-semibold text-foreground text-base leading-snug">
          {mission.name}
        </h3>
        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
          {mission.description}
        </p>
      </div>
    </div>

    {/* Meta */}
    <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
      <span className="flex items-center gap-1 bg-secondary rounded-full px-2.5 py-1">
        <Clock className="h-3 w-3" />
        {mission.estimatedTime}
      </span>
      <span className="flex items-center gap-1 bg-secondary rounded-full px-2.5 py-1">
        {mission.mode === "equipa" ? <Users className="h-3 w-3" /> : <span>👤</span>}
        {mission.mode === "equipa" ? "Equipa" : "Individual"}
      </span>
      <span className="flex items-center gap-1 bg-secondary rounded-full px-2.5 py-1">
        {mission.type === "interior" ? <Home className="h-3 w-3" /> : <TreePine className="h-3 w-3" />}
        {mission.type === "interior" ? "Interior" : "Exterior"}
      </span>
      <span className="bg-primary/10 text-primary rounded-full px-2.5 py-1 font-medium">
        {ageGroupLabels[mission.ageGroup]}
      </span>
    </div>

    {/* Benefits */}
    <div className="flex flex-wrap gap-1.5">
      {mission.benefits.map((b) => (
        <span
          key={b}
          className={`text-xs px-2.5 py-1 rounded-full font-medium ${benefitColors[b]}`}
        >
          {benefitLabels[b]}
        </span>
      ))}
    </div>

    {/* CTA */}
    <button
      onClick={() => onStart(mission)}
      className={`mt-1 w-full rounded-xl py-2 text-sm font-semibold transition-all duration-200 flex items-center justify-center gap-1.5 ${
        completed
          ? "bg-green-100 text-green-700 hover:bg-green-200"
          : "bg-primary text-primary-foreground hover:opacity-90"
      }`}
    >
      {completed ? (
        <>
          <CheckCircle2 className="h-4 w-4" /> Repetir missão
        </>
      ) : (
        <>
          Iniciar missão <ChevronRight className="h-4 w-4" />
        </>
      )}
    </button>
  </motion.div>
);

// ─── Age groups filter list ───────────────────────────────────
const ageGroups: { value: AgeGroup | "all"; label: string }[] = [
  { value: "all", label: "Todas as idades" },
  { value: "4-6", label: "4–6 anos" },
  { value: "7-10", label: "7–10 anos" },
  { value: "10+", label: "10+ anos" },
];

// ─── Main page ────────────────────────────────────────────────
export default function WorldMissions() {
  const [selectedAge, setSelectedAge] = useState<AgeGroup | "all">("all");
  const [selectedType, setSelectedType] = useState<MissionType | "all">("all");
  const [selectedMode, setSelectedMode] = useState<MissionMode | "all">("all");
  const [activeMission, setActiveMission] = useState<Mission | null>(null);
  const [showProgress, setShowProgress] = useState(false);

  const { children } = useChildren();
  const [selectedChildId, setSelectedChildId] = useState<string>("");

  // Inicializa com a primeira criança quando carregarem
  const effectiveChildId = selectedChildId || children[0]?.id || "";

  const { completeMission, isMissionCompleted, state } = useWorldMissions(effectiveChildId);
  const childFirstName = children.find((c) => c.id === effectiveChildId)?.name.split(" ")[0] ?? "";

  const [showNotice, setShowNotice] = useState(() => {
    try { return localStorage.getItem(NOTICE_KEY) !== "1"; } catch { return true; }
  });
  const dismissNotice = () => {
    setShowNotice(false);
    try { localStorage.setItem(NOTICE_KEY, "1"); } catch { /* sem armazenamento: volta a aparecer */ }
  };

  // Missões feitas por esta criança (uma vez cada, a mais recente primeiro)
  // e as qualidades que trabalham, sem números.
  const doneMissions = useMemo(() => {
    const seen = new Set<string>();
    const out: Mission[] = [];
    for (const c of state.completed) {
      if (!c.missionId || seen.has(c.missionId)) continue;
      const m = missions.find((x) => x.id === c.missionId);
      if (m) { seen.add(m.id); out.push(m); }
    }
    return out;
  }, [state.completed]);
  const distinct = distinctMissions(state.completed);
  const step = stepFor(distinct);
  const upcoming = nextStep(distinct);
  const titleAfter = (childId: string, missionId: string) =>
    childId === effectiveChildId ? stepAfterCompleting(state.completed, missionId) : null;

  const qualities = useMemo(
    () => Array.from(new Set(doneMissions.flatMap((m) => m.benefits))),
    [doneMissions],
  );

  const filtered = useMemo(() => {
    return missions.filter((m) => {
      if (selectedAge !== "all" && m.ageGroup !== selectedAge) return false;
      if (selectedType !== "all" && m.type !== selectedType) return false;
      if (selectedMode !== "all" && m.mode !== selectedMode) return false;
      return true;
    });
  }, [selectedAge, selectedType, selectedMode]);

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8">

        {/* ── Header ── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col sm:flex-row sm:items-end gap-4"
        >
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground font-medium tracking-wide uppercase">
              <span className="text-lg">🌍</span> Área Transversal
            </div>
            <h1 className="font-heading text-4xl font-bold text-foreground leading-tight">
              Missões do Mundo
            </h1>
            <p className="text-lg text-muted-foreground font-light leading-relaxed">
              Cuidar do nosso mundo começa em casa.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {children.length > 1 && (
              <Select value={effectiveChildId} onValueChange={setSelectedChildId}>
                <SelectTrigger className="w-[160px] h-9 text-sm">
                  <SelectValue placeholder="Criança" />
                </SelectTrigger>
                <SelectContent>
                  {children.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name.split(" ")[0]}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            <button
              onClick={() => setShowProgress((p) => !p)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                showProgress
                  ? "bg-foreground text-background border-foreground"
                  : "bg-card border-border text-foreground hover:border-foreground/40"
              }`}
            >
              <span className="text-base">{step.icon}</span>
              O caminho{childFirstName ? ` de ${childFirstName}` : ""}
            </button>
          </div>
        </motion.div>

        {/* ── Progress Panel ── */}
        <AnimatePresence>
          {showProgress && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.4 }}
              className="overflow-hidden"
            >
              <div className={`rounded-3xl border p-6 bg-gradient-to-br ${step.color} ${step.borderColor} space-y-6`}>
                {/* Child tabs (only when multiple children) */}
                {children.length > 1 && (
                  <div className="flex gap-2">
                    {children.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedChildId(c.id)}
                        className={`px-4 py-1.5 rounded-full text-sm font-semibold border transition-all duration-200 ${
                          effectiveChildId === c.id
                            ? "bg-white border-emerald-300 text-foreground shadow-sm"
                            : "bg-white/40 border-emerald-100 text-foreground/60 hover:bg-white/70"
                        }`}
                      >
                        {c.name.split(" ")[0]}
                      </button>
                    ))}
                  </div>
                )}

                {/* Título do caminho: sobe com missões diferentes feitas e conversadas */}
                <div className="flex items-center gap-4">
                  <span className="text-5xl">{step.icon}</span>
                  <div className="flex-1">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">No caminho</p>
                    <h2 className={`font-heading text-2xl font-bold ${step.textColor}`}>{step.name}</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">{step.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {PATH_STEPS.map((s, i) => {
                    const reached = distinct >= s.minMissions;
                    return (
                      <div key={s.id} className="flex items-center gap-1 shrink-0">
                        <div className={`flex flex-col items-center gap-1 px-3 py-2 rounded-xl border text-center transition-all ${reached ? "bg-white/70 border-white/60 shadow-sm" : "bg-white/20 border-white/20 opacity-50"}`}>
                          <span className="text-xl">{s.icon}</span>
                          <span className="text-[10px] font-semibold text-foreground leading-tight max-w-[72px]">{s.name}</span>
                        </div>
                        {i < PATH_STEPS.length - 1 && <div className={`h-px w-4 shrink-0 ${reached ? "bg-foreground/30" : "bg-foreground/10"}`} />}
                      </div>
                    );
                  })}
                </div>
                <p className="text-sm text-muted-foreground">
                  {upcoming
                    ? `O próximo é ${upcoming.name}: chega-se lá experimentando missões novas e conversando sobre elas.`
                    : "Chegou ao fim deste caminho. Em janeiro, cada missão passa a ter os seus passos: com ajuda, com uma dica, sozinho, ensino alguém."}
                </p>

                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Qualidades que está a cultivar
                  </p>
                  {qualities.length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                      Ainda nenhuma missão registada. Comecem por uma pequena, feita juntos.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {qualities.map((b) => (
                        <span key={b} className={`text-xs px-2.5 py-1 rounded-full font-medium ${benefitColors[b]}`}>
                          🌱 {benefitLabels[b]}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {doneMissions.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Missões que já fez
                    </p>
                    <ul className="flex flex-wrap gap-2">
                      {doneMissions.map((m) => (
                        <li key={m.id} className="flex items-center gap-1.5 bg-white/70 rounded-full px-3 py-1 text-sm">
                          <span>{m.icon}</span> {m.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Philosophy note */}
                <p className="text-xs text-muted-foreground text-center italic border-t border-emerald-100 pt-4">
                  Sem pontos nem comparações entre irmãos. Celebrem o passo: "Lembras-te de quando precisavas de ajuda para isto?"
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Nota única sobre a mudança (sem pontos nem prémios) ── */}
        {showNotice && (
          <div className="rounded-2xl border border-border bg-card p-4 flex gap-3 items-start">
            <span className="text-xl">🌱</span>
            <div className="flex-1 text-sm space-y-1">
              <p className="font-semibold text-foreground">As Missões deixaram de ter pontos e prémios</p>
              <p className="text-muted-foreground">
                Queremos que a criança arrume o quarto porque já sabe e gosta de o fazer, não pelo que recebe em troca.
                O truque de hoje: quando uma missão correr bem, digam-lhe o que viram mudar ("Hoje fizeste sozinho").
              </p>
            </div>
            <button onClick={dismissNotice} className="text-xs text-muted-foreground hover:text-foreground shrink-0">
              Percebi
            </button>
          </div>
        )}

        <div className="space-y-6">
            {/* ── Filters ── */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="bg-card border border-border rounded-2xl p-5 shadow-soft space-y-4"
            >
              <h2 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider">
                Filtrar missões
              </h2>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium">Idade</p>
                <div className="flex flex-wrap gap-2">
                  {ageGroups.map((ag) => (
                    <FilterChip key={ag.value} active={selectedAge === ag.value} onClick={() => setSelectedAge(ag.value)}>
                      {ag.label}
                    </FilterChip>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium">Espaço</p>
                <div className="flex flex-wrap gap-2">
                  <FilterChip active={selectedType === "all"} onClick={() => setSelectedType("all")}>Todos</FilterChip>
                  <FilterChip active={selectedType === "interior"} onClick={() => setSelectedType("interior")}>
                    <span className="flex items-center gap-1.5"><Home className="h-3.5 w-3.5" /> Interior</span>
                  </FilterChip>
                  <FilterChip active={selectedType === "exterior"} onClick={() => setSelectedType("exterior")}>
                    <span className="flex items-center gap-1.5"><TreePine className="h-3.5 w-3.5" /> Exterior</span>
                  </FilterChip>
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium">Modalidade</p>
                <div className="flex flex-wrap gap-2">
                  <FilterChip active={selectedMode === "all"} onClick={() => setSelectedMode("all")}>Todas</FilterChip>
                  <FilterChip active={selectedMode === "individual"} onClick={() => setSelectedMode("individual")}>👤 Individual</FilterChip>
                  <FilterChip active={selectedMode === "equipa"} onClick={() => setSelectedMode("equipa")}>
                    <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5" /> Equipa</span>
                  </FilterChip>
                </div>
              </div>
            </motion.div>

            {/* ── Mission Grid ── */}
            <div>
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-heading text-lg font-semibold text-foreground">
                  {filtered.length === missions.length
                    ? "Todas as missões"
                    : `${filtered.length} missão${filtered.length !== 1 ? "ões" : ""} encontrada${filtered.length !== 1 ? "s" : ""}`}
                </h2>
                {state.completed.length > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {state.completed.length} concluída{state.completed.length !== 1 ? "s" : ""}
                  </span>
                )}
              </div>

              {filtered.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-16 text-muted-foreground"
                >
                  <div className="text-5xl mb-4">🌱</div>
                  <p className="font-heading text-lg font-medium">Nenhuma missão encontrada</p>
                  <p className="text-sm mt-1">Tenta ajustar os filtros para descobrir mais missões.</p>
                </motion.div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filtered.map((mission, i) => (
                    <MissionCard
                      key={mission.id}
                      mission={mission}
                      index={i}
                      completed={isMissionCompleted(mission.id)}
                      onStart={setActiveMission}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* ── Footer ── */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="border-t border-border pt-8 pb-4 text-center"
            >
              <p className="text-sm text-muted-foreground leading-relaxed max-w-md mx-auto">
                As missões são sugestões de ponto de partida. Adapta-as ao ritmo, ao espaço
                e à personalidade de cada criança.
              </p>
            </motion.div>
        </div>

      </div>

      {/* ── Reflection Dialog ── */}
      <ReflectionDialog
        mission={activeMission}
        open={!!activeMission}
        onClose={() => setActiveMission(null)}
        defaultChildId={effectiveChildId}
        onComplete={(childId, feeling, learning) => {
          if (activeMission) {
            completeMission.mutate(
              { mission: activeMission, childId, feeling, learning },
              { onError: () => toast({ title: "Erro ao guardar missão", variant: "destructive" }) }
            );
            setShowProgress(true);
          }
        }}
        children={children}
        titleAfter={titleAfter}
      />
    </AppLayout>
  );
}
