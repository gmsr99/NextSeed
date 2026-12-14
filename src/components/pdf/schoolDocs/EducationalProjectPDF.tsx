// R-19 · Projeto educativo para a matrícula em ensino doméstico.
// Segue o que as minutas de protocolo pedem (DL 70/2021): organização do
// currículo com referência ao Perfil dos Alunos, às Aprendizagens Essenciais e
// às dimensões de Cidadania e Desenvolvimento, mais metodologias, tempo,
// recursos, avaliação e articulação com a escola.
import { Document, Page, Text, View } from "@react-pdf/renderer";
import { PROJECT_SECTIONS, type ProjectDraft, type SchoolSheet } from "@/lib/schoolDocs/types";
import { ageOn, fmtDateLong, schoolYearLong } from "@/lib/schoolDocs/compose";
import { C, S, Footer, IdGrid, Section, Signature, registerSchoolFonts } from "./theme";

interface Props {
  sheet: SchoolSheet;
  childName: string;
  birthDate: string | null;
  schoolYear: string;
  draft: ProjectDraft;
  today: string;
}

export default function EducationalProjectPDF({ sheet, childName, birthDate, schoolYear, draft, today }: Props) {
  registerSchoolFonts();
  const fullName = sheet.studentFullName || childName;
  const age = ageOn(birthDate, today);

  return (
    <Document title={`Projeto educativo · ${draft.anoLetivo} · ${fullName}`} author={sheet.responsavelNome || undefined}>
      <Page size="A4" style={S.cover}>
        <View>
          <Text style={S.eyebrow}>Ensino doméstico · Ano letivo {draft.anoLetivo}</Text>
          <Text style={S.coverTitle}>Projeto educativo</Text>
          <Text style={[S.coverTitle, { color: C.accent, marginTop: 2, fontSize: 24 }]}>{schoolYearLong(schoolYear)}</Text>
          <Text style={S.coverName}>{fullName}</Text>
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
            ["Professor(a)-tutor(a)", sheet.professorTutor.trim() || "A indicar pelo agrupamento"],
            ["Responsável educativo(a)", sheet.responsavelNome],
          ]}
        />
      </Page>

      <Page size="A4" style={S.page}>
        {PROJECT_SECTIONS.map(({ key, label }, i) => (
          <Section key={key} title={`${i + 1}. ${label}`} text={draft.texts[key] ?? ""}>
            {key === "curriculo" && draft.curriculo.length > 0 && (
              <View style={S.table}>
                <View style={S.tr} wrap={false} fixed>
                  <Text style={[S.th, { width: "30%" }]}>Componente</Text>
                  <Text style={[S.th, { width: "70%" }]}>Como trabalhamos</Text>
                </View>
                {draft.curriculo.map((r, j) => (
                  <View key={j} style={[S.tr, j === draft.curriculo.length - 1 ? { borderBottomWidth: 0 } : {}]} wrap={false}>
                    <Text style={[S.td, { width: "30%", fontFamily: "Nunito", fontWeight: 700 }]}>{r.disciplina}</Text>
                    <Text style={[S.td, { width: "70%" }]}>{r.como}</Text>
                  </View>
                ))}
              </View>
            )}
          </Section>
        ))}

        {sheet.fraseFinal.trim() && <Text style={S.quote}>{sheet.fraseFinal.trim()}</Text>}
        <Signature place={sheet.localidade} date={fmtDateLong(today)} name={sheet.responsavelNome} role={sheet.responsavelPapel} />
        <Footer left={`${fullName} · Projeto educativo ${draft.anoLetivo}`} />
      </Page>
    </Document>
  );
}
