export type ConductorQuery = { number: string; color: string | null; invalidColor?: boolean };

const COLOR_CODES = ["GNYE", "RD", "WH", "BN", "BK", "BU", "GY", "GR", "YE", "OG", "VT", "PK", "SH", "PE"];
const COLOR_ALT = COLOR_CODES.join("|");

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Extracts a conductor number and, when explicitly supplied, its exact color code. */
export function parseConductorQuery(input: string): ConductorQuery | null {
  const text = String(input || "").toUpperCase();
  const labelledNumber = text.match(/\b(?:CONDUCTOR|CABLE|HILO)\s*(?:N[.º°]?\s*)?(\d{1,4})\b/)
    || text.match(/\bN[ÚU]MERO\s+(\d{1,4})\b/);
  const explicitColor = text.match(new RegExp(`\\b(?:COLOR|COLOUR)\\s*[:=]?\\s*(?:ROJO\\s*)?\\(?(${COLOR_ALT})\\)?\\b`));
  const paired = text.match(new RegExp(`\\b(\\d{1,4})\\b\\s*(?:[,;:]?\\s*|\\(\\s*)(?:COLOR\\s*)?(${COLOR_ALT})\\b`))
    || text.match(new RegExp(`\\b(${COLOR_ALT})\\b\\s+(\\d{1,4})\\b`));

  const number = labelledNumber?.[1] || (paired ? (paired[1].match(/^\d+$/) ? paired[1] : paired[2]) : null);
  if (!number) return null;
  const colorLabelPresent = /\\b(?:COLOR|COLOUR)\\b/.test(text);
  if (colorLabelPresent && !explicitColor) return { number, color: null, invalidColor: true };

  let color = explicitColor?.[1] || null;
  if (!color && paired) color = paired[1].match(/^\d+$/) ? paired[2] : paired[1];
  if (!color) {
    const n = escapeRegex(number);
    const adjacent = text.match(new RegExp(`\\b${n}\\b(?:\\s*[,;:]?\\s*(?:COLOR\\s*)?|\\s*\\(\\s*)(${COLOR_ALT})\\b`))
      || text.match(new RegExp(`\\b(${COLOR_ALT})\\b\\s+${n}\\b`));
    if (adjacent) color = adjacent[1] || adjacent[2] || null;
  }
  return { number, color };
}

/** Matches a standalone conductor number and its exact adjacent color, never another wire's color. */
export function matchesConductorOccurrence(content: string, number: string, color?: string | null): boolean {
  const text = String(content || "").toUpperCase();
  const n = escapeRegex(number);
  const numberPattern = new RegExp(`(^|[^0-9])${n}([^0-9]|$)`);
  if (!numberPattern.test(text)) return false;
  if (!color) return true;
  const c = escapeRegex(color.toUpperCase());
  const forward = new RegExp(`\\b${n}\\b(?:\\s*[,;:]?\\s*(?:COLOR\\s*)?|\\s*\\(\\s*)\\b${c}\\b`);
  const reverse = new RegExp(`\\b${c}\\b\\s+${n}\\b`);
  const descriptive = new RegExp(`\\b${n}\\b\\s*(?:,?\\s*(?:Y\\s*)?COLOR\\s+(?:ROJO\\s*)?\\(?${c}\\)?|\\s*\\(\\s*${c}\\s*\\))`);
  return forward.test(text) || reverse.test(text) || descriptive.test(text);
}
