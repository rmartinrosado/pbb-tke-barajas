import { validateDocumentPath, validateDeclaredPdfSize } from "./validation-utils.ts";

const pathCases: Array<[unknown, boolean]> = [
  ["documento.pdf", true],
  ["carpeta/subcarpeta/documento.PDF", true],
  ["", false], [null, false], ["/absoluto.pdf", false],
  ["carpeta/../documento.pdf", false], ["carpeta\\documento.pdf", false],
  ["carpeta//documento.pdf", false], ["documento.txt", false],
  ["documento.pdf\nmalicioso", false], ["a".repeat(1025) + ".pdf", false],
];
for (const [value, valid] of pathCases) {
  const actual = validateDocumentPath(value) === null;
  if (actual !== valid) throw new Error(`Ruta ${JSON.stringify(value)}: esperado válido=${valid}, obtenido=${actual}`);
}

const sizeCases: Array<[unknown, boolean]> = [
  [1, true], ["3145728", true], [0, false], [-1, false], ["NaN", false],
  [31 * 1024 * 1024, false],
];
for (const [value, valid] of sizeCases) {
  const actual = validateDeclaredPdfSize(value, 30 * 1024 * 1024) === null;
  if (actual !== valid) throw new Error(`Tamaño ${String(value)}: esperado válido=${valid}, obtenido=${actual}`);
}
console.log("OK: validación de rutas y tamaño declarado del PDF.");
