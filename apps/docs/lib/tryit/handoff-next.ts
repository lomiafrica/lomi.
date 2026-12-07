/* @proprietary license */

export const DOCS_HANDOFF_FALLBACK = '/api';

const DOCS_ORIGIN_SENTINEL = 'https://docs.lomi.africa';

/** Same-origin docs path (with optional query) after consuming a dashboard handoff code. */
export function safeDocsHandoffNext(next: string | null | undefined): string {
  if (!next) return DOCS_HANDOFF_FALLBACK;
  if (
    !next.startsWith('/') ||
    next.startsWith('//') ||
    next.includes('\\') ||
    next.includes('://')
  ) {
    return DOCS_HANDOFF_FALLBACK;
  }
  try {
    const parsed = new URL(next, DOCS_ORIGIN_SENTINEL);
    if (parsed.origin !== DOCS_ORIGIN_SENTINEL) return DOCS_HANDOFF_FALLBACK;
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return DOCS_HANDOFF_FALLBACK;
  }
}

/** Build a same-origin docs redirect URL without encoding query strings into pathname. */
export function resolveDocsHandoffDestination(
  origin: string,
  next: string | null | undefined,
): URL {
  return new URL(safeDocsHandoffNext(next), origin);
}
