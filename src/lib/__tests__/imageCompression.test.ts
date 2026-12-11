import { describe, it, expect } from "vitest";
import { fitWithin, toJpegName, compressImage, MAX_DIMENSION_PX } from "../imageCompression";

describe("fitWithin", () => {
  it("não aumenta imagens pequenas", () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });

  it("reduz pelo lado maior e mantém a proporção (paisagem)", () => {
    expect(fitWithin(4032, 3024)).toEqual({ width: MAX_DIMENSION_PX, height: 1200 });
  });

  it("reduz pelo lado maior e mantém a proporção (retrato)", () => {
    expect(fitWithin(3024, 4032)).toEqual({ width: 1200, height: MAX_DIMENSION_PX });
  });
});

describe("toJpegName", () => {
  it("troca a extensão por .jpg", () => {
    expect(toJpegName("IMG_1234.HEIC")).toBe("IMG_1234.jpg");
    expect(toJpegName("jardim.abelhas.png")).toBe("jardim.abelhas.jpg");
  });

  it("acrescenta .jpg quando não há extensão", () => {
    expect(toJpegName("foto")).toBe("foto.jpg");
  });
});

describe("compressImage", () => {
  it("deixa GIFs intactos (podem ser animados)", async () => {
    const gif = new File(["GIF89a"], "anim.gif", { type: "image/gif" });
    expect(await compressImage(gif)).toBe(gif);
  });

  it("devolve o original quando a imagem não pode ser descodificada", async () => {
    const broken = new File(["não é uma imagem"], "x.jpg", { type: "image/jpeg" });
    expect(await compressImage(broken)).toBe(broken);
  });
});

// T-32: as fotos perdem o EXIF (localização GPS) antes de subirem
import { readBytes, stripJpegMetadata } from "../imageCompression";

function seg(marker: number, payload: number[]): number[] {
  const len = payload.length + 2;
  return [0xff, marker, len >> 8, len & 0xff, ...payload];
}
const ascii = (s: string) => [...s].map((c) => c.charCodeAt(0));
// JPEG mínimo: SOI, APP0 (JFIF), APP1 (EXIF com "GPS"), APP2 ICC, COM, DQT, SOS + dados, EOI
function jpegWithExif(): Uint8Array {
  return Uint8Array.from([
    0xff, 0xd8,
    ...seg(0xe0, ascii("JFIF\0\x01\x01")),
    ...seg(0xe1, [...ascii("Exif\0\0"), ...ascii("GPSLatitude 38.7 GPSLongitude -9.1")]),
    ...seg(0xe2, [...ascii("ICC_PROFILE\0"), 1, 1, 9, 9]),
    ...seg(0xfe, ascii("comentario")),
    ...seg(0xdb, [0, ...new Array(64).fill(1)]),
    ...seg(0xda, [1, 1, 0, 0, 63, 0]), 0x12, 0x34, 0x56,
    0xff, 0xd9,
  ]);
}
const has = (b: Uint8Array, s: string) => new TextDecoder("latin1").decode(b).includes(s);

describe("stripJpegMetadata (T-32)", () => {
  it("tira o EXIF (com o GPS) e os comentários, mantém o JFIF, o perfil de cor e a imagem", () => {
    const src = jpegWithExif();
    expect(has(src, "GPSLatitude")).toBe(true);
    const out = stripJpegMetadata(src);
    expect(has(out, "Exif")).toBe(false);
    expect(has(out, "GPSLatitude")).toBe(false);
    expect(has(out, "comentario")).toBe(false);
    expect(has(out, "JFIF")).toBe(true);
    expect(has(out, "ICC_PROFILE")).toBe(true);
    // começa e acaba como um JPEG e os dados da imagem ficam iguais
    expect([out[0], out[1]]).toEqual([0xff, 0xd8]);
    expect([...out.slice(-5)]).toEqual([0x12, 0x34, 0x56, 0xff, 0xd9]);
  });

  it("deixa como está o que não é JPEG ou está mal formado", () => {
    const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 1, 2, 3]);
    expect(stripJpegMetadata(png)).toBe(png);
    const broken = Uint8Array.from([0xff, 0xd8, 0x00, 0x01, 0x02]);
    expect(stripJpegMetadata(broken)).toBe(broken);
  });

  it("compressImage nunca devolve o EXIF, mesmo quando o browser não consegue re-codificar", async () => {
    const file = new File([jpegWithExif()], "IMG_0001.jpg", { type: "image/jpeg" });
    const out = await compressImage(file);
    const bytes = await readBytes(out);
    expect(has(bytes, "GPSLatitude")).toBe(false);
    expect(has(bytes, "Exif")).toBe(false);
  });
});
