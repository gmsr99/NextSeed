// Mapa semanal da criança (R-11, pedido do Elton a 24 nov, especificação
// aprovada a 26 nov). Uma página por criança, para ela se orientar sozinha:
// os dias, as atividades com um desenho da disciplina e uma caixa para marcar,
// e linhas livres para as tarefas da casa. Sem pontos: só caixas, e espaço
// para autocolantes, se a família quiser. No pré-escolar, menos palavras e
// desenhos maiores.
// R-13 (D-027, 27 nov): a criança vê-se na semana. O título usa os interesses
// dela, aparece a grande pergunta da semana, uma linha para o que quer
// descobrir (1.º–2.º) ou o objetivo (3.º em diante), e no fim o canto
// "aprendi… e construí…". A lógica de texto vive em lib/childWeek.ts.
import { Document, Page, Text, View, StyleSheet, Svg, Rect, Circle, Path, Line, Polygon } from "@react-pdf/renderer";
import type { GeneratedPlanItem } from "@/lib/planGenerator";
import { DISCIPLINE_LABELS, DISCIPLINE_COLORS, DAY_LABELS, formatWeekRange, getWeekDates } from "@/lib/planGenerator";
import { isOptional } from "@/lib/essentialPlan";
import type { Child } from "@/lib/types";
import { childStage, weekHeadline, openingPrompt, closingPrompts, childItemText, themeLine } from "@/lib/childWeek";
import { suggestedTasks, type TaskIcon } from "@/lib/childTasks";

const GREEN = "#2D4A2D";
const S = StyleSheet.create({
  page: { fontFamily: "Helvetica", padding: 24, color: "#1F2937" },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 10 },
  title: { fontSize: 20, fontWeight: "bold", color: GREEN },
  sub: { fontSize: 9, color: "#6B7280" },
  grid: { flexDirection: "row", gap: 6 },
  col: { flex: 1, borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 6, padding: 5 },
  dayTitle: { fontSize: 11, fontWeight: "bold", color: "#FFFFFF", backgroundColor: GREEN, borderRadius: 4, padding: "3 5", marginBottom: 5, textAlign: "center" },
  item: { flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 5, padding: 3, borderRadius: 4 },
  itemText: { flex: 1, fontSize: 8.5, lineHeight: 1.3 },
  itemTextSmall: { flex: 1, fontSize: 7.5, lineHeight: 1.3, color: "#6B7280" },
  extra: { fontSize: 7, color: "#6B7280", marginTop: 2, marginBottom: 2 },
  tasks: { marginTop: 10, borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 6, padding: 6 },
  tasksTitle: { fontSize: 11, fontWeight: "bold", color: GREEN, marginBottom: 4 },
  taskRow: { flexDirection: "row", alignItems: "center", height: 20, borderBottomWidth: 1, borderColor: "#F3F4F6" },
  taskLabel: { width: 150, fontSize: 8, color: "#9CA3AF" },
  taskLabelRow: { width: 150, flexDirection: "row", alignItems: "center", gap: 4 },
  taskText: { fontSize: 8, color: "#374151" },
  preCaption: { flex: 1, fontSize: 5.5, color: "#C4C8CE", lineHeight: 1.2 },
  taskCell: { flex: 1, alignItems: "center" },
  taskHead: { flex: 1, fontSize: 8, textAlign: "center", color: "#6B7280" },
  foot: { marginTop: 6, fontSize: 7, color: "#9CA3AF" },
  headline: { fontSize: 9, color: "#6B7280", marginTop: 1 },
  question: { fontSize: 10, color: GREEN, marginBottom: 6 },
  writeRow: { flexDirection: "row", alignItems: "flex-end", marginBottom: 8 },
  writeLabel: { fontSize: 9, color: "#374151", marginRight: 6 },
  writeLine: { flex: 1, borderBottomWidth: 1, borderColor: "#9CA3AF", height: 12 },
  bottom: { flexDirection: "row", gap: 8, marginTop: 10 },
  close: { flex: 2, borderWidth: 1, borderColor: "#E5E7EB", borderRadius: 6, padding: 6 },
  closeLabel: { fontSize: 9, fontWeight: "bold", color: GREEN, marginBottom: 2 },
  closeSpace: { borderBottomWidth: 1, borderColor: "#F3F4F6", marginBottom: 4 },
});

/** Caixa para a criança marcar */
function Box({ size = 11 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 12 12">
      <Rect x="0.75" y="0.75" width="10.5" height="10.5" rx="2" stroke="#374151" strokeWidth={1.2} fill="#FFFFFF" />
    </Svg>
  );
}

/** R-16/R-17: desenho simples de cada tarefa da casa (formas básicas, sem personagens) */
function TaskPicture({ icon, size }: { icon: TaskIcon; size: number }) {
  const c = "#2D4A2D";
  const common = { width: size, height: size, viewBox: "0 0 24 24" };
  switch (icon) {
    case "toys": // caixa com bola e cubo
      return (<Svg {...common}><Rect x="3" y="11" width="18" height="10" rx="1.5" fill="#D97706" /><Circle cx="9" cy="8" r="3.5" fill="#2563EB" /><Rect x="13" y="4" width="6" height="6" rx="1" fill="#DC2626" /></Svg>);
    case "laundry": // cesto
      return (<Svg {...common}><Path d="M4 9 H20 L18 21 H6 Z" fill="#A16207" /><Path d="M7 9 C8 5 16 5 17 9" stroke="#A16207" strokeWidth={1.5} fill="none" /><Rect x="8" y="6" width="8" height="4" fill="#60A5FA" /></Svg>);
    case "plant": // vaso com folhas
      return (<Svg {...common}><Path d="M7 14 H17 L15.5 21 H8.5 Z" fill="#C2410C" /><Path d="M12 14 C12 9 8 6 5 6 C5 10 8 13 12 14 Z" fill="#16A34A" /><Path d="M12 14 C12 8 16 5 19 5 C19 10 16 13 12 14 Z" fill="#22C55E" /></Svg>);
    case "napkin":
    case "table": // prato com garfo e faca
      return (<Svg {...common}><Circle cx="12" cy="12" r="7" fill="#FFFFFF" stroke={c} strokeWidth={1.5} /><Circle cx="12" cy="12" r="4" fill="#E5E7EB" /><Line x1="3" y1="5" x2="3" y2="19" stroke={c} strokeWidth={1.5} /><Line x1="21" y1="5" x2="21" y2="19" stroke={c} strokeWidth={1.5} /></Svg>);
    case "bed": // cama
      return (<Svg {...common}><Rect x="2" y="12" width="20" height="5" rx="1" fill="#3B82F6" /><Rect x="3" y="9" width="6" height="3" rx="1" fill="#FFFFFF" stroke="#9CA3AF" strokeWidth={0.8} /><Line x1="3" y1="17" x2="3" y2="20" stroke={c} strokeWidth={1.5} /><Line x1="21" y1="17" x2="21" y2="20" stroke={c} strokeWidth={1.5} /></Svg>);
    case "pet": // tigela
      return (<Svg {...common}><Path d="M3 12 H21 C21 17 17 20 12 20 C7 20 3 17 3 12 Z" fill="#7C3AED" /><Circle cx="9" cy="11" r="1.5" fill="#A16207" /><Circle cx="14" cy="10.5" r="1.5" fill="#A16207" /></Svg>);
    case "shoes": // par de sapatos
      return (<Svg {...common}><Path d="M2 16 C2 12 5 11 7 11 L9 14 H11 V18 H2 Z" fill="#B45309" /><Path d="M13 16 C13 12 16 11 18 11 L20 14 H22 V18 H13 Z" fill="#92400E" /></Svg>);
    case "fold": // pilha de roupa
      return (<Svg {...common}><Rect x="4" y="15" width="16" height="4" rx="1" fill="#60A5FA" /><Rect x="5" y="11" width="14" height="4" rx="1" fill="#F472B6" /><Rect x="6" y="7" width="12" height="4" rx="1" fill="#FBBF24" /></Svg>);
    case "snack": // maçã
      return (<Svg {...common}><Circle cx="12" cy="14" r="7" fill="#DC2626" /><Path d="M12 7 C12 5 13 3 15 3" stroke="#78350F" strokeWidth={1.5} fill="none" /><Path d="M13 6 C15 4 18 5 18 5 C17 7 15 7 13 6 Z" fill="#16A34A" /></Svg>);
    case "trash": // caixote
      return (<Svg {...common}><Rect x="6" y="8" width="12" height="13" rx="1.5" fill="#6B7280" /><Rect x="4" y="5" width="16" height="3" rx="1" fill="#374151" /><Rect x="10" y="3" width="4" height="2" fill="#374151" /></Svg>);
    case "cook": // tacho
      return (<Svg {...common}><Rect x="4" y="10" width="16" height="9" rx="2" fill="#9CA3AF" /><Rect x="3" y="8" width="18" height="2.5" rx="1" fill="#4B5563" /><Line x1="1" y1="13" x2="4" y2="13" stroke="#4B5563" strokeWidth={1.8} /><Line x1="20" y1="13" x2="23" y2="13" stroke="#4B5563" strokeWidth={1.8} /></Svg>);
  }
}

/** Desenho simples de cada disciplina (sem imagens de fora, sem personagens) */
function Icon({ discipline, size }: { discipline: string; size: number }) {
  const c = DISCIPLINE_COLORS[discipline] ?? "#9CA3AF";
  const common = { width: size, height: size, viewBox: "0 0 24 24" };
  switch (discipline) {
    case "language": // lápis
      return (
        <Svg {...common}>
          <Polygon points="4,20 6,14 16,4 20,8 10,18" fill={c} />
          <Polygon points="4,20 6,14 10,18" fill="#F3F4F6" />
        </Svg>
      );
    case "math": // mais e menos
      return (
        <Svg {...common}>
          <Rect x="3" y="3" width="18" height="18" rx="4" fill={c} />
          <Line x1="8" y1="9" x2="8" y2="15" stroke="#FFFFFF" strokeWidth={2} />
          <Line x1="5" y1="12" x2="11" y2="12" stroke="#FFFFFF" strokeWidth={2} />
          <Line x1="14" y1="12" x2="19" y2="12" stroke="#FFFFFF" strokeWidth={2} />
        </Svg>
      );
    case "world": // folha
      return (
        <Svg {...common}>
          <Path d="M4 20 C4 9 11 4 20 4 C20 13 15 20 4 20 Z" fill={c} />
          <Line x1="5" y1="19" x2="15" y2="9" stroke="#FFFFFF" strokeWidth={1.5} />
        </Svg>
      );
    case "expression": // paleta
      return (
        <Svg {...common}>
          <Circle cx="12" cy="12" r="9" fill={c} />
          <Circle cx="8" cy="9" r="1.8" fill="#FFFFFF" />
          <Circle cx="13" cy="7" r="1.8" fill="#FFFFFF" />
          <Circle cx="16" cy="11" r="1.8" fill="#FFFFFF" />
        </Svg>
      );
    case "english": // balão de fala
      return (
        <Svg {...common}>
          <Path d="M4 5 H20 V15 H11 L7 19 V15 H4 Z" fill={c} />
        </Svg>
      );
    case "project": // estrela
      return (
        <Svg {...common}>
          <Polygon points="12,3 14.6,9 21,9.3 16,13.4 17.8,20 12,16.3 6.2,20 8,13.4 3,9.3 9.4,9" fill={c} />
        </Svg>
      );
    case "reading": // livro aberto
      return (
        <Svg {...common}>
          <Path d="M3 6 C6 5 9 5 12 7 V19 C9 17 6 17 3 18 Z" fill={c} />
          <Path d="M21 6 C18 5 15 5 12 7 V19 C15 17 18 17 21 18 Z" fill={c} opacity={0.7} />
        </Svg>
      );
    case "world_visit": // árvore
      return (
        <Svg {...common}>
          <Polygon points="12,3 20,15 4,15" fill={c} />
          <Rect x="10.5" y="15" width="3" height="5" fill="#92400E" />
        </Svg>
      );
    default:
      return (
        <Svg {...common}>
          <Circle cx="12" cy="12" r="8" fill={c} />
        </Svg>
      );
  }
}

interface Props {
  children: Child[];
  planItems: GeneratedPlanItem[];
  weekStart: Date;
  /** Interesses da semana por criança (R-13); sem eles fica o título de sempre */
  interestsByChild?: Record<string, string[]>;
  /** Fio condutor da semana (a grande pergunta) */
  weekTheme?: string;
}

export default function ChildWeekMapPDF({ children, planItems, weekStart, interestsByChild, weekTheme }: Props) {
  const dates = getWeekDates(weekStart);
  return (
    <Document title="O meu mapa da semana">
      {children.map((child) => {
        const stage = childStage(child.school_year);
        const pre = stage === "pre";
        const headline = weekHeadline(interestsByChild?.[child.id] ?? child.interests);
        const opening = openingPrompt(stage);
        const closing = closingPrompts(stage);
        const items = planItems.filter((i) => i.child_id === child.id && !i.is_fixed);
        const days = [1, 2, 3, 4, 5].filter((d) => items.some((i) => i.day_of_week === d));
        const iconSize = pre ? 30 : 14;
        const tasks = suggestedTasks(child.birth_date);
        return (
          <Page key={child.id} size="A4" orientation="landscape" style={S.page}>
            <View style={S.header}>
              <View>
                <Text style={S.title}>{headline ?? `A semana de ${child.name}`}</Text>
                {headline && <Text style={S.headline}>A semana de {child.name}</Text>}
              </View>
              <Text style={S.sub}>{formatWeekRange(weekStart)} · marca a caixa quando acabares</Text>
            </View>

            {themeLine(weekTheme) ? <Text style={S.question}>{themeLine(weekTheme)}</Text> : null}
            {opening && (
              <View style={S.writeRow}>
                <Text style={S.writeLabel}>{opening}</Text>
                <View style={S.writeLine} />
              </View>
            )}

            <View style={S.grid}>
              {days.map((d) => {
                const dayItems = items
                  .filter((i) => i.day_of_week === d)
                  .sort((a, b) => a.time_slot.localeCompare(b.time_slot) || a.sort_order - b.sort_order);
                const core = dayItems.filter((i) => !isOptional(i));
                const extra = dayItems.filter((i) => isOptional(i));
                return (
                  <View key={d} style={S.col}>
                    <Text style={S.dayTitle}>{DAY_LABELS[d - 1]} {dates[d - 1].getDate()}</Text>
                    {core.map((i, k) => (
                      <View key={k} style={[S.item, { backgroundColor: (DISCIPLINE_COLORS[i.discipline] ?? "#E5E7EB") + "22" }]} wrap={false}>
                        <Icon discipline={i.discipline} size={iconSize} />
                        {pre ? (
                          // R-17: a criança do pré-escolar ainda não lê: só o desenho e a caixa.
                          // A legenda, pequena e clara, é para o adulto.
                          <Text style={S.preCaption}>{childItemText(i.title, stage)}</Text>
                        ) : (
                          <Text style={S.itemText}>{`${DISCIPLINE_LABELS[i.discipline] ?? ""}: ${childItemText(i.title, stage)}`}</Text>
                        )}
                        <Box size={pre ? 18 : 11} />
                      </View>
                    ))}
                    {extra.length > 0 && <Text style={S.extra}>Se houver tempo</Text>}
                    {extra.map((i, k) => (
                      <View key={`x${k}`} style={S.item} wrap={false}>
                        <Icon discipline={i.discipline} size={pre ? 22 : 11} />
                        <Text style={pre ? S.preCaption : S.itemTextSmall}>{childItemText(i.title, stage)}</Text>
                        <Box size={10} />
                      </View>
                    ))}
                  </View>
                );
              })}
            </View>

            <View style={S.bottom} wrap={false}>
            <View style={[S.tasks, { flex: 3, marginTop: 0 }]}>
              <Text style={S.tasksTitle}>As minhas tarefas</Text>
              <View style={S.taskRow}>
                <Text style={S.taskLabel}> </Text>
                {days.map((d) => <Text key={d} style={S.taskHead}>{DAY_LABELS[d - 1].slice(0, 3)}</Text>)}
              </View>
              {/* R-16: três tarefas pela idade, com desenho; a última linha fica livre */}
              {tasks.map((t) => (
                <View key={t.label} style={[S.taskRow, pre ? { height: 30 } : {}]}>
                  <View style={S.taskLabelRow}>
                    <TaskPicture icon={t.icon} size={pre ? 24 : 14} />
                    <Text style={pre ? S.preCaption : S.taskText}>{t.label}</Text>
                  </View>
                  {days.map((d) => <View key={d} style={S.taskCell}><Box size={pre ? 16 : 11} /></View>)}
                </View>
              ))}
              <View style={S.taskRow}>
                <Text style={S.taskLabel}>________________________</Text>
                {days.map((d) => <View key={d} style={S.taskCell}><Box size={pre ? 16 : 11} /></View>)}
              </View>
              <View style={S.taskRow}>
                <Text style={S.taskLabel}>Autocolantes (se quiserem)</Text>
                {days.map((d) => (
                  <View key={d} style={S.taskCell}>
                    <Svg width={16} height={16} viewBox="0 0 16 16">
                      <Circle cx="8" cy="8" r="7" stroke="#D1D5DB" strokeWidth={1} strokeDasharray="2,2" fill="#FFFFFF" />
                    </Svg>
                  </View>
                ))}
              </View>
            </View>
            <View style={S.close}>
              {closing.map((c) => (
                <View key={c}>
                  <Text style={S.closeLabel}>{c}</Text>
                  <View style={[S.closeSpace, { height: pre ? 34 : closing.length > 2 ? 16 : 26 }]} />
                </View>
              ))}
            </View>
            </View>
            <Text style={S.foot}>Tarefas sugeridas para a idade; a linha em branco é para escreverem uma vossa.{pre ? " No pré-escolar, os desenhos chegam: a legenda clara é só para o adulto." : ""}</Text>
          </Page>
        );
      })}
    </Document>
  );
}
