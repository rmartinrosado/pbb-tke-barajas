import { normalizePdfTextItems } from "./text-utils.ts";

const extracted = normalizePdfTextItems([
  { str: "ALARMA 071", hasEOL: true },
  { str: "Sensores neutrales", hasEOL: true },
  { str: "Estado:", hasEOL: false },
  { str: "ACTIVO", hasEOL: true },
  { str: "", hasEOL: true },
  { type: "beginMarkedContent" },
]);

const expected = "ALARMA 071\nSensores neutrales\nEstado: ACTIVO";
if (extracted !== expected) {
  throw new Error(`Normalización inesperada.\nEsperado: ${JSON.stringify(expected)}\nObtenido: ${JSON.stringify(extracted)}`);
}

const blank = normalizePdfTextItems([{ type: "beginMarkedContent" }, { str: "   " }]);
if (blank !== "") throw new Error(`Una página vacía debe producir texto vacío; obtenido: ${JSON.stringify(blank)}`);

console.log("OK: normalización de líneas, espacios, elementos no textuales y página vacía.");
