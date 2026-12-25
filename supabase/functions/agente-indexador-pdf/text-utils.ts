// Normaliza los elementos de texto devueltos por PDF.js.
// Se comparte entre el indexador y las pruebas para validar exactamente la misma lógica.
export function normalizePdfTextItems(items: unknown[]): string {
  return items
    .filter((item): item is { str: string; hasEOL?: boolean } =>
      typeof item === "object" && item !== null &&
      "str" in item && typeof (item as { str?: unknown }).str === "string"
    )
    .map((item) => item.str + (item.hasEOL ? "\n" : " "))
    .join("")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}
