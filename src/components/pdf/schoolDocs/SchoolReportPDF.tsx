// R-19 · Relatório do período para a escola de matrícula (ensino doméstico).
// Estrutura: capa com identificação → introdução → uma secção por área, com as
// Aprendizagens Essenciais trabalhadas e fotos escolhidas pela família →
// projetos, socialização, metodologias, avaliação, próximos passos, conclusão
// e assinatura. Prevalece o texto; as fotos só entram por escolha da família.
import { Document, Page, Text, View, Image } from "@react-pdf/renderer";
import { REPORT_AREAS, REPORT_TEXT_SECTIONS, type AreaEvidence, type AreaKey, type ReportDraft, type SchoolSheet } from "@/lib/schoolDocs/types";
import { academicYearOf, ageOn, fmtDateLong, schoolYearLong } from "@/lib/schoolDocs/compose";
import { C, S, Footer, IdGrid, PhotoGrid, Section, Signature, registerSchoolFonts } from "./theme";

export interface ReportPhoto { src: string; caption: string; area: AreaKey | "projetos" }

interface Props {
  sheet: SchoolSheet;
  childName: string;
  birthDate: string | null;
  schoolYear: string;
  draft: ReportDraft;
  evidence: Record<AreaKey, AreaEvidence>;
  /** Já convertidas em data URL, só as escolhidas */
  photos: ReportPhoto[];
  coverSrc: string | null;
  /** Já não é usado: o relatório é datado do fim do período. */
  today?: string;
}

const MAX_AE = 14;

export default function SchoolReportPDF({ sheet, childName, birthDate, schoolYear, draft, evidence, photos, coverSrc }: Props) {
  registerSchoolFonts();
  const fullName = sheet.studentFullName || childName;
  const ano = academicYearOf(draft.startDate);
  const age = ageOn(birthDate, draft.endDate);
  const textLabel = (k: string) => REPORT_TEXT_SECTIONS.find((s) => s.key === k)?.label ?? k;
  const areas = REPORT_AREAS.filter((a) => !draft.hiddenAreas.includes(a.key));
  const photosOf = (k: AreaKey | "projetos") => photos.filter((p) => p.area === k);

  return (
    <Document title={`Relatório de atividades · ${draft.periodLabel} · ${fullName}`} author={sheet.responsavelNome || undefined}>
      <Page size="A4" style={S.cover}>
        <View>
          <Text style={S.eyebrow}>Ensino doméstico · Ano letivo {ano}</Text>
          <Text style={S.coverTitle}>Relatório de atividades</Text>
          <Text style={[S.coverTitle, { color: C.accent, marginTop: 2 }]}>{draft.periodLabel}</Text>
          <Text style={S.coverName}>{fullName}</Text>
          <Text style={S.coverDates}>De {fmtDateLong(draft.startDate)} a {fmtDateLong(draft.endDate)}</Text>
          {coverSrc && <Image src={coverSrc} style={S.coverImage} />}
        </View>
        <IdGrid
          rows={[
            ["Aluno(a)", fullName],
            ["Data de nascimento", birthDate ? `${fmtDateLong(birthDate)}${age != null ? ` (${age} anos)` : ""}` : ""],
            ["Ano de escolaridade", schoolYearLong(schoolYear)],
            ["Regime", "Ensino doméstico (Decreto-Lei n.º 70/2021)"],
            ["Agrupamento de escolas", sheet.agrupamento],
            ["Escola de matrícula", sheet.escola],
            ["Turma de referência", sheet.turma],
            ["Professor(a)-tutor(a)", sheet.professorTutor.trim() || "Não indicado pelo agrupamento até à data"],
            ["Responsável educativo(a)", sheet.responsavelNome],
          ]}
        />
      </Page>

      <Page size="A4" style={S.page}>
        <Section title={textLabel("introducao")} text={draft.texts.introducao} />

        {areas.map(({ key, label }) => {
          const ev = evidence[key];
          const aes = ev?.aprendizagens ?? [];
          const showEv = draft.showEvidence && (aes.length > 0 || (ev?.manuais.length ?? 0) > 0);
          return (
            <Section key={key} title={label} text={draft.areas[key]}>
              {showEv && (
                <View style={S.evidence} wrap={false}>
                  {aes.length > 0 && <Text style={S.evidenceTitle}>Aprendizagens Essenciais trabalhadas neste período</Text>}
                  {aes.slice(0, MAX_AE).map((a, i) => (
                    <Text key={i} style={S.evidenceItem}>• {a.text}{a.consolidated ? " (consolidado)" : " (em progresso)"}</Text>
                  ))}
                  {aes.length > MAX_AE && <Text style={S.evidenceItem}>… e mais {aes.length - MAX_AE}, registadas no portefólio.</Text>}
                  {(ev?.manuais.length ?? 0) > 0 && <Text style={[S.evidenceTitle, { marginTop: aes.length ? 6 : 0 }]}>Manuais</Text>}
                  {ev?.manuais.map((m, i) => <Text key={i} style={S.evidenceItem}>• {m}</Text>)}
                </View>
              )}
              <PhotoGrid photos={photosOf(key)} />
            </Section>
          );
        })}

        <Section title={textLabel("projetos")} text={draft.texts.projetos}>
          <PhotoGrid photos={photosOf("projetos")} />
        </Section>

        {(["socializacao", "metodologias", "avaliacao", "proximos", "conclusao"] as const).map((k) => (
          <Section key={k} title={textLabel(k)} text={draft.texts[k]} />
        ))}

        {sheet.fraseFinal.trim() && <Text style={S.quote}>{sheet.fraseFinal.trim()}</Text>}

        <Signature
          place={sheet.localidade}
          date={fmtDateLong(draft.endDate)}
          name={sheet.responsavelNome}
          role={sheet.responsavelPapel}
        />
        <Footer left={`${fullName} · ${draft.periodLabel} · ${ano}`} />
      </Page>
    </Document>
  );
}

