export function extractRequestedPages(message: string): number[] {
  const values: number[] = [];
  const listPattern = /p[aá]ginas?\s+(?:f[ií]sicas?\s+)?(\d+(?:\s*(?:,|y|e)\s*\d+)*)/gi;
  for (const match of message.matchAll(listPattern)) {
    for (const raw of match[1].match(/\d+/g) || []) {
      const page = Number(raw);
      if (Number.isInteger(page) && page >= 1 && page <= 500) values.push(page);
    }
  }
  const singlePattern = /p[aá]gina\s+(?:f[ií]sica\s+)?(\d+)/gi;
  for (const match of message.matchAll(singlePattern)) {
    const page = Number(match[1]);
    if (Number.isInteger(page) && page >= 1 && page <= 500) values.push(page);
  }
  return [...new Set(values)].sort((a, b) => a - b);
}

export function extractPdfFilename(message: string): string | null {
  const match = message.match(/[A-Za-z0-9_.-]+\.pdf\b/i);
  return match?.[0] ?? null;
}
