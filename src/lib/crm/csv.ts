// I-56 · CSV para o Excel (o ficheiro leva BOM UTF-8 na página). Separador ";"
// (o Excel em português usa a vírgula nas casas decimais).
// Células que começam por = + - @ levam um apóstrofo (evita fórmulas no Excel).
export function csvCell(v: string): string {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return /[";\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(header: string[], rows: string[][]): string {
  return [header, ...rows].map((r) => r.map(csvCell).join(";")).join("\r\n");
}
