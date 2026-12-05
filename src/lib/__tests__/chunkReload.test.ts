import { describe, it, expect } from "vitest";
import { isChunkLoadError } from "../chunkReload";

describe("isChunkLoadError (T-22)", () => {
  it("reconhece as mensagens dos browsers quando a página já não existe", () => {
    expect(isChunkLoadError(new TypeError("Failed to fetch dynamically imported module: https://nexseed.pt/assets/Financinhas-DsdyRxih.js"))).toBe(true);
    expect(isChunkLoadError(new TypeError("error loading dynamically imported module"))).toBe(true); // Firefox
    expect(isChunkLoadError(new TypeError("Importing a module script failed."))).toBe(true); // Safari
    expect(isChunkLoadError(new Error("Unable to preload CSS for /assets/x.css"))).toBe(true);
  });

  it("não confunde com outros erros", () => {
    expect(isChunkLoadError(new Error("Cannot read properties of undefined"))).toBe(false);
    expect(isChunkLoadError(null)).toBe(false);
  });
});
