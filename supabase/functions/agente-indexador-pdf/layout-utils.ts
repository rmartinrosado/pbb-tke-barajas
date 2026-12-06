// Reconstruye líneas de texto conservando coordenadas PDF.js.
// El origen de coordenadas PDF está abajo a la izquierda; y se normaliza
// a una coordenada de lectura arriba-abajo para facilitar la inspección.
export type PositionedTextItem = {
  str: string;
  transform?: number[];
  width?: number;
  height?: number;
  hasEOL?: boolean;
};

export type PageLayout = {
  width: number;
  height: number;
  lines: Array<{
    y: number;
    items: Array<{ text: string; x: number; y: number; width: number; height: number }>;
    text: string;
  }>;
};

export function buildPageLayout(
  items: unknown[],
  pageWidth: number,
  pageHeight: number,
): PageLayout {
  const positioned = items.flatMap((raw) => {
    if (!raw || typeof raw !== "object") return [];
    const item = raw as PositionedTextItem;
    if (typeof item.str !== "string" || !item.str.trim()) return [];
    const t = Array.isArray(item.transform) ? item.transform : [];
    const x = Number(t[4]);
    const pdfY = Number(t[5]);
    const width = Number(item.width ?? 0);
    const height = Math.abs(Number(item.height ?? t[3] ?? 0));
    if (![x, pdfY, width, height].every(Number.isFinite)) return [];
    return [{
      text: item.str.trim(),
      x,
      y: pageHeight - pdfY,
      width: Math.max(0, width),
      height: Math.max(0, height),
      hasEOL: Boolean(item.hasEOL),
    }];
  }).sort((a, b) => a.y - b.y || a.x - b.x);

  const heights = positioned.map((item) => item.height).filter((h) => h > 0).sort((a, b) => a - b);
  const medianHeight = heights.length ? heights[Math.floor(heights.length / 2)] : 8;
  const tolerance = Math.max(1.5, Math.min(5, medianHeight * 0.45));
  const rows: typeof positioned[] = [];

  for (const item of positioned) {
    let target = rows.find((row) => Math.abs(row.reduce((sum, entry) => sum + entry.y, 0) / row.length - item.y) <= tolerance);
    if (!target) {
      target = [];
      rows.push(target);
    }
    target.push(item);
  }

  const lines = rows.map((row) => {
    row.sort((a, b) => a.x - b.x);
    const y = row.reduce((sum, item) => sum + item.y, 0) / row.length;
    return {
      y: Math.round(y * 100) / 100,
      items: row.map(({ text, x, y: itemY, width, height }) => ({
        text,
        x: Math.round(x * 100) / 100,
        y: Math.round(itemY * 100) / 100,
        width: Math.round(width * 100) / 100,
        height: Math.round(height * 100) / 100,
      })),
      text: row.map((item) => item.text).join(" "),
    };
  }).sort((a, b) => a.y - b.y);

  return { width: pageWidth, height: pageHeight, lines };
}
