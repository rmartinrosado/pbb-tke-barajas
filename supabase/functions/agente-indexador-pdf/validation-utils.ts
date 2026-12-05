// Validaciones puras del indexador: sin acceso a Supabase ni al runtime Edge.
export function validateDocumentPath(value: unknown): string | null {
  if (typeof value !== "string") return "Indica la ruta exacta de un PDF del bucket planos";
  const doc = value.trim();
  if (!doc || doc.length > 1024 || doc.startsWith("/") || doc.includes("..") ||
      doc.includes("\\") || /[\u0000-\u001f\u007f]/.test(doc) ||
      doc.split("/").some((part) => !part) || !doc.toLowerCase().endsWith(".pdf")) {
    return "Indica una ruta válida de un PDF del bucket planos";
  }
  return null;
}

export function validateDeclaredPdfSize(value: unknown, maxBytes: number): string | null {
  const size = Number(value);
  if (!Number.isFinite(size) || size <= 0) return "Los metadatos del PDF no contienen un tamaño válido";
  if (size > maxBytes) return "PDF superior al límite permitido";
  return null;
}
