/**
 * Splits text into plain and marked runs, marking every case-insensitive occurrence of any quote.
 * Overlapping quotes merge into one mark. Used to show the user which of their words were read.
 */

/** One run of text. */
export interface TextPart {
  /** Offset of the run in the text: a stable key. */
  start: number;
  text: string;
  marked: boolean;
}

function ranges(text: string, quotes: readonly string[]): [number, number][] {
  const lower = text.toLowerCase();
  const found: [number, number][] = [];
  for (const quote of quotes) {
    const needle = quote.trim().toLowerCase();
    if (needle === '') continue;
    for (
      let at = lower.indexOf(needle);
      at !== -1;
      at = lower.indexOf(needle, at + needle.length)
    ) {
      found.push([at, at + needle.length]);
    }
  }
  return found.sort((a, b) => a[0] - b[0]);
}

function merge(sorted: [number, number][]): [number, number][] {
  const merged: [number, number][] = [];
  for (const [start, end] of sorted) {
    const last = merged.at(-1);
    if (last && start <= last[1]) last[1] = Math.max(last[1], end);
    else merged.push([start, end]);
  }
  return merged;
}

/** `text` cut into runs, with every quote marked. */
export function markQuotes(text: string, quotes: readonly string[]): TextPart[] {
  const parts: TextPart[] = [];
  let cursor = 0;
  for (const [start, end] of merge(ranges(text, quotes))) {
    if (start > cursor)
      parts.push({ start: cursor, text: text.slice(cursor, start), marked: false });
    parts.push({ start, text: text.slice(start, end), marked: true });
    cursor = end;
  }
  if (cursor < text.length) parts.push({ start: cursor, text: text.slice(cursor), marked: false });
  return parts;
}
