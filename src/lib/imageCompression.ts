// Compressão de fotos no cliente, antes do upload para o Storage.
//
// Porquê (docs de negócio 03 §5.4 / D-025): as fotos eram guardadas tal como
// saíam do telemóvel (até 10 MB cada) — a única linha de custo sem teto e
// irreversível. Reduzir para ~300 KB corta o armazenamento ~10× e protege o
// tier gratuito do Supabase.
//
// Bónus de privacidade: re-codificar a imagem num <canvas> descarta os
// metadados EXIF, incluindo a localização GPS que muitos telemóveis gravam
// nas fotos — relevante quando as fotos são de crianças.

export const MAX_DIMENSION_PX = 1600;
export const TARGET_BYTES = 350 * 1024;
const QUALITY_STEPS = [0.82, 0.72, 0.62, 0.52];

/** Dimensões finais mantendo a proporção, com o lado maior ≤ maxDimension. */
export function fitWithin(
  width: number,
  height: number,
  maxDimension = MAX_DIMENSION_PX,
): { width: number; height: number } {
  const longest = Math.max(width, height);
  if (longest <= maxDimension) return { width, height };
  const scale = maxDimension / longest;
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

const isJpeg = (b: Uint8Array) => b.length > 3 && b[0] === 0xff && b[1] === 0xd8;

/**
 * Tira os metadados de um JPEG (T-32): segmentos APP1 (EXIF, com a
 * localização GPS, e XMP), APP2–APP15 exceto o perfil de cor ICC (APP2) e os
 * comentários (COM). Mantém a imagem intacta. Se os bytes não forem um JPEG
 * bem formado, devolve-os como estão.
 */
export function stripJpegMetadata(bytes: Uint8Array): Uint8Array {
  if (!isJpeg(bytes)) return bytes;
  const out: number[] = [0xff, 0xd8];
  let i = 2;
  while (i + 4 <= bytes.length) {
    if (bytes[i] !== 0xff) return bytes; // mal formado
    const marker = bytes[i + 1];
    // SOS: daqui para a frente são os dados da imagem; copiar o resto
    if (marker === 0xda) {
      for (let k = i; k < bytes.length; k++) out.push(bytes[k]);
      return Uint8Array.from(out);
    }
    const len = (bytes[i + 2] << 8) | bytes[i + 3];
    if (len < 2 || i + 2 + len > bytes.length) return bytes;
    const isApp = marker >= 0xe1 && marker <= 0xef;
    const isIcc = marker === 0xe2 && String.fromCharCode(...bytes.slice(i + 4, i + 15)) === "ICC_PROFILE";
    const drop = (isApp && !isIcc) || marker === 0xfe;
    if (!drop) for (let k = i; k < i + 2 + len; k++) out.push(bytes[k]);
    i += 2 + len;
  }
  return bytes;
}

/** Bytes de um ficheiro (FileReader quando não há Blob.arrayBuffer, em browsers antigos). */
export function readBytes(blob: Blob): Promise<Uint8Array> {
  if (typeof blob.arrayBuffer === "function") return blob.arrayBuffer().then((b) => new Uint8Array(b));
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(new Uint8Array(r.result as ArrayBuffer));
    r.onerror = () => reject(r.error);
    r.readAsArrayBuffer(blob);
  });
}

/** Devolve o ficheiro sem metadados, se for JPEG; os outros seguem como estão. */
async function withoutMetadata(file: File): Promise<File> {
  try {
    const bytes = await readBytes(file);
    if (!isJpeg(bytes)) return file;
    const clean = stripJpegMetadata(bytes);
    if (clean === bytes) return file;
    return new File([clean], file.name, { type: file.type || "image/jpeg", lastModified: file.lastModified });
  } catch {
    return file;
  }
}

/** Nome do ficheiro com extensão .jpg (o resultado é sempre JPEG). */
export function toJpegName(name: string): string {
  const base = name.replace(/\.[^./\\]+$/, "");
  return `${base || "foto"}.jpg`;
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

/**
 * Devolve uma versão comprimida da imagem (JPEG, ≤1600px, ~≤350 KB).
 * Best-effort: GIFs (podem ser animados) e qualquer imagem que o browser não
 * consiga descodificar (ex.: HEIC fora do Safari) seguem como estão — nunca
 * impede o registo de uma atividade.
 */
export async function compressImage(file: File): Promise<File> {
  if (file.type.toLowerCase() === "image/gif") return file;
  if (typeof createImageBitmap !== "function" || typeof document === "undefined") return withoutMetadata(file);

  let bitmap: ImageBitmap | null = null;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const { width, height } = fitWithin(bitmap.width, bitmap.height);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return withoutMetadata(file);
    // Fundo branco: PNGs com transparência ficariam pretos em JPEG.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(bitmap, 0, 0, width, height);

    let best: Blob | null = null;
    for (const quality of QUALITY_STEPS) {
      const blob = await canvasToBlob(canvas, quality);
      if (!blob) break;
      best = blob;
      if (blob.size <= TARGET_BYTES) break;
    }

    // A versão re-codificada já não tem EXIF. Se não ficou mais pequena, fica o
    // original, mas sem os metadados (T-32: nunca sobe a localização GPS).
    if (!best) return withoutMetadata(file);
    if (best.size >= file.size) return withoutMetadata(file);
    // O Safari (WebKit) escreve um bloco EXIF próprio no JPEG do canvas: limpar também o resultado
    const clean = stripJpegMetadata(await readBytes(best));
    return new File([clean], toJpegName(file.name), { type: "image/jpeg", lastModified: Date.now() });
  } catch {
    return withoutMetadata(file);
  } finally {
    bitmap?.close();
  }
}
