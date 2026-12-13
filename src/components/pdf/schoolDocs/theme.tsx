// R-19 · Estilo próprio dos documentos para a escola (relatório e projeto).
// Sem marca NexSeed: o documento é da família. Texto em Lora (serifa, lê-se
// bem em páginas longas), títulos em Nunito. Fontes em /public/fonts (OFL).
import { Font, StyleSheet, Text, View, Image } from "@react-pdf/renderer";
import type { ReactNode } from "react";

let registered = false;
export function registerSchoolFonts() {
  if (registered) return;
  registered = true;
  const base = typeof window !== "undefined" ? `${window.location.origin}/fonts` : "/fonts";
  Font.register({
    family: "Lora",
    fonts: [
      { src: `${base}/lora-400.ttf` },
      { src: `${base}/lora-400-italic.ttf`, fontStyle: "italic" },
      { src: `${base}/lora-700.ttf`, fontWeight: 700 },
    ],
  });
  Font.register({
    family: "Nunito",
    fonts: [
      { src: `${base}/nunito-400.ttf` },
      { src: `${base}/nunito-700.ttf`, fontWeight: 700 },
      { src: `${base}/nunito-800.ttf`, fontWeight: 800 },
    ],
  });
  // Não partir palavras com hífen automático (fica estranho em português)
  Font.registerHyphenationCallback((word) => [word]);
}

export const C = {
  ink: "#2B2A28",
  soft: "#5E5850",
  muted: "#8A8378",
  accent: "#C2603A",
  sage: "#6B8F71",
  sageTint: "#EEF3EC",
  cream: "#FBF7F0",
  line: "#E6DFD3",
};

export const S = StyleSheet.create({
  page: { fontFamily: "Lora", fontSize: 10.5, color: C.ink, paddingTop: 54, paddingBottom: 60, paddingHorizontal: 58, lineHeight: 1.55 },
  cover: { fontFamily: "Lora", backgroundColor: C.cream, color: C.ink, padding: 58, justifyContent: "space-between" },
  eyebrow: { fontFamily: "Nunito", fontSize: 9, letterSpacing: 2, color: C.accent, textTransform: "uppercase" },
  coverTitle: { fontFamily: "Nunito", fontWeight: 800, fontSize: 34, lineHeight: 1.1, marginTop: 10 },
  coverName: { fontSize: 20, marginTop: 14 },
  coverDates: { fontFamily: "Nunito", fontSize: 10, color: C.soft, marginTop: 6 },
  coverImage: { width: "100%", height: 250, objectFit: "cover", borderRadius: 10, marginTop: 22 },
  idBox: { borderTopWidth: 1, borderColor: C.line, paddingTop: 12, flexDirection: "row", flexWrap: "wrap" },
  idItem: { width: "50%", marginBottom: 8, paddingRight: 10 },
  idLabel: { fontFamily: "Nunito", fontSize: 7.5, color: C.muted, textTransform: "uppercase", letterSpacing: 1 },
  idValue: { fontSize: 10, marginTop: 1 },
  h2Wrap: { flexDirection: "row", alignItems: "center", marginTop: 18, marginBottom: 8 },
  h2Bar: { width: 4, height: 16, backgroundColor: C.accent, borderRadius: 2, marginRight: 8 },
  h2: { fontFamily: "Nunito", fontWeight: 800, fontSize: 15, color: C.ink },
  p: { marginBottom: 7, textAlign: "justify" },
  bulletRow: { flexDirection: "row", marginBottom: 3 },
  bulletDot: { width: 12, color: C.accent },
  bulletText: { flex: 1 },
  evidence: { backgroundColor: C.sageTint, borderRadius: 6, padding: 10, marginTop: 4, marginBottom: 8 },
  evidenceTitle: { fontFamily: "Nunito", fontWeight: 700, fontSize: 8.5, color: C.sage, textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 },
  evidenceItem: { fontSize: 9, lineHeight: 1.4, marginBottom: 2 },
  photos: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", marginTop: 4, marginBottom: 6 },
  photo: { width: "48.5%", marginBottom: 8 },
  photoImg: { width: "100%", height: 150, objectFit: "cover", borderRadius: 6 },
  photoCaption: { fontSize: 8, fontStyle: "italic", color: C.soft, marginTop: 3 },
  quote: { fontStyle: "italic", fontSize: 11, color: C.soft, textAlign: "center", marginTop: 22, marginHorizontal: 40 },
  signature: { marginTop: 34, alignItems: "center" },
  signLine: { width: 220, borderBottomWidth: 0.8, borderColor: C.ink, marginTop: 34, marginBottom: 4 },
  signName: { fontFamily: "Nunito", fontWeight: 700, fontSize: 10 },
  signRole: { fontSize: 9, color: C.soft },
  footer: { position: "absolute", bottom: 26, left: 58, right: 58, flexDirection: "row", justifyContent: "space-between", borderTopWidth: 0.6, borderColor: C.line, paddingTop: 6 },
  footerText: { fontFamily: "Nunito", fontSize: 7.5, color: C.muted },
  table: { borderWidth: 0.6, borderColor: C.line, borderRadius: 4, marginTop: 4, marginBottom: 8 },
  tr: { flexDirection: "row", borderBottomWidth: 0.6, borderColor: C.line },
  th: { fontFamily: "Nunito", fontWeight: 700, fontSize: 8.5, padding: 6, backgroundColor: C.sageTint, color: C.sage },
  td: { fontSize: 9, padding: 6, lineHeight: 1.4 },
});

/** Um bloco de texto (parágrafo ou lista). Linhas a começar por "•" ou "-" são itens. */
function Block({ block }: { block: string }) {
  const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
  if (lines.some((l) => /^[•-]\s/.test(l))) {
    return (
      <View style={{ marginBottom: 7 }}>
        {lines.map((l, j) =>
          /^[•-]\s/.test(l) ? (
            <View key={j} style={S.bulletRow} wrap={false}>
              <Text style={S.bulletDot}>•</Text>
              <Text style={S.bulletText}>{l.replace(/^[•-]\s+/, "")}</Text>
            </View>
          ) : (
            <Text key={j} style={S.p}>{l}</Text>
          ),
        )}
      </View>
    );
  }
  return <Text style={S.p}>{lines.join(" ")}</Text>;
}

export function splitBlocks(text: string): string[] {
  return text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
}

/** Texto livre → parágrafos (linha em branco) e listas. */
export function Paragraphs({ text }: { text: string }) {
  return <>{splitBlocks(text).map((b, i) => <Block key={i} block={b} />)}</>;
}

/** Título + texto. O título nunca fica sozinho no fundo da página: vai com o 1.º parágrafo. */
export function Section({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  const [first, ...rest] = splitBlocks(text);
  return (
    <View>
      <View wrap={false}>
        <H2>{title}</H2>
        {first && <Block block={first} />}
      </View>
      {rest.map((b, i) => <Block key={i} block={b} />)}
      {children}
    </View>
  );
}

export function H2({ children }: { children: ReactNode }) {
  return (
    <View style={S.h2Wrap}>
      <View style={S.h2Bar} />
      <Text style={S.h2}>{children}</Text>
    </View>
  );
}

export function IdGrid({ rows }: { rows: [string, string][] }) {
  return (
    <View style={S.idBox}>
      {rows.filter(([, v]) => v && v.trim()).map(([label, value]) => (
        <View key={label} style={S.idItem}>
          <Text style={S.idLabel}>{label}</Text>
          <Text style={S.idValue}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

export function Footer({ left }: { left: string }) {
  return (
    <View style={S.footer} fixed>
      <Text style={S.footerText}>{left}</Text>
      <Text style={S.footerText} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
    </View>
  );
}

export function Signature({ place, date, name, role }: { place: string; date: string; name: string; role: string }) {
  return (
    <View style={S.signature} wrap={false}>
      <Text style={{ fontSize: 10 }}>{[place, date].filter(Boolean).join(", ")}</Text>
      <View style={S.signLine} />
      <Text style={S.signName}>{name}</Text>
      <Text style={S.signRole}>{role}</Text>
    </View>
  );
}

export function PhotoGrid({ photos }: { photos: { src: string; caption: string }[] }) {
  if (!photos.length) return null;
  return (
    <View style={S.photos}>
      {photos.map((p, i) => (
        <View key={i} style={S.photo} wrap={false}>
          <Image src={p.src} style={S.photoImg} />
          <Text style={S.photoCaption}>{p.caption}</Text>
        </View>
      ))}
    </View>
  );
}
