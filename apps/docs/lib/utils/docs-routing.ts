/* @proprietary license */

import type { Metadata } from 'next';
import type { Language } from '@/lib/i18n/config';
import { Cookies } from '@lomi./shared';
import { getDocsSiteOrigin } from '@/lib/utils/metadata';

/** Legacy locale prefixes redirected away by `proxy.ts`. */
export const DOCS_LEGACY_PREFIX_LOCALES = ['en', 'fr', 'es', 'pt', 'zh'] as const;

export type DocsLegacyPrefixLocale =
  (typeof DOCS_LEGACY_PREFIX_LOCALES)[number];

export const DOCS_NOT_FOUND_MARKDOWN_PATH = '/not-found.md';
export const DOCS_OVERVIEW_MARKDOWN_PATH = '/llms.mdx/start/overview';

const MACHINE_EXACT_PATHS = new Set([
  '/llms.txt',
  '/llms-full.txt',
  '/llms.mdx',
  DOCS_NOT_FOUND_MARKDOWN_PATH,
  '/sitemap.xml',
  '/robots.txt',
  '/openapi.json',
  '/agent-openapi.json',
  '/agents',
  '/agents.md',
]);

const MACHINE_PATH_PREFIXES = [
  '/_next/',
  '/og/',
  '/llms.mdx/',
  '/static.json',
  '/agents/',
  '/.well-known/',
  '/tryit/',
] as const;

/**
 * Next.js route handlers under `app/api`. Docs pages also live at `/api/...`,
 * so a blanket `/api/` prefix would skip the locale rewrite and 404 them.
 * Match the route or its children only — `/api/support` must not swallow
 * `/api/support-requests`.
 */
const DOCS_APP_API_ROUTES = [
  '/api/search',
  '/api/proxy',
  '/api/tryit-context',
  '/api/tryit-prefs',
  '/api/support',
  '/api/ready',
] as const;

function isDocsAppApiRoute(pathname: string): boolean {
  return DOCS_APP_API_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );
}

export function normalizeDocsPath(path: string): string {
  if (!path || path === '/') {
    return '/';
  }
  const withLeading = path.startsWith('/') ? path : `/${path}`;
  return withLeading.replace(/\/+$/, '') || '/';
}

/** Canonical markdown endpoint for page Copy / Open-in-LLM actions. */
export function buildDocsMarkdownUrl(pageUrl: string): string {
  const path = normalizeDocsPath(pageUrl);
  return path === '/' ? '/llms.mdx' : `/llms.mdx${path}`;
}

export function isDocsMachinePath(pathname: string): boolean {
  const path = normalizeDocsPath(pathname);
  if (MACHINE_EXACT_PATHS.has(path)) {
    return true;
  }
  if (isDocsAppApiRoute(path)) {
    return true;
  }
  return MACHINE_PATH_PREFIXES.some((prefix) => path.startsWith(prefix));
}

/**
 * Rewrite Accept: text/markdown to the `/llms.mdx` route handler.
 * Do not rewrite to `/*.mdx` and hope `next.config` chains; proxy rewrites
 * skip config rewrites, so that path used to render HTML.
 */
export function docsMarkdownAcceptRewritePath(pathname: string): string | null {
  const path = normalizeDocsPath(pathname);
  if (path.startsWith('/llms.mdx') || path.endsWith('.mdx')) {
    return null;
  }
  if (isDocsMachinePath(path)) {
    return null;
  }
  if (path === '/') {
    return DOCS_OVERVIEW_MARKDOWN_PATH;
  }
  return buildDocsMarkdownUrl(path);
}

type ParsedDocsLocalePath = {
  locale: DocsLegacyPrefixLocale | null;
  pathname: string;
};

/**
 * Internal App Router prefix used so each locale can be statically generated
 * while public URLs stay unprefixed. Middleware rewrites `/start/overview` to
 * `/l/en/start/overview` (or `/l/fr/...`) from the language cookie, then
 * Accept-Language. The matcher skips `/l/` so the rewritten request is not
 * redirected in a loop.
 */
export const DOCS_INTERNAL_LOCALE_PREFIX = '/l';

const DOCS_LOCALES = new Set(['en', 'fr', 'es', 'pt', 'zh']);

export function parseDocsLang(value: string | undefined | null): Language {
  return value && DOCS_LOCALES.has(value) ? (value as Language) : 'en';
}

/** Best `en` or `fr` match in an Accept-Language header. Null when neither is listed. */
export function docsLocaleFromAcceptLanguage(
  header: string | null | undefined,
): Language | null {
  if (!header) return null;
  let best: { locale: Language; q: number; index: number } | null = null;
  const parts = header.split(',');
  for (let index = 0; index < parts.length; index++) {
    const part = parts[index];
    const [tagRaw, ...params] = part.trim().split(';');
    const tag = tagRaw.trim().toLowerCase();
    const locale: Language | null = tag.startsWith('fr')
      ? 'fr'
      : tag.startsWith('es')
        ? 'es'
        : tag.startsWith('pt')
          ? 'pt'
          : tag.startsWith('zh')
            ? 'zh'
            : tag.startsWith('en')
              ? 'en'
              : null;
    if (!locale) continue;
    let q = 1;
    for (const param of params) {
      const [key, value] = param.trim().split('=');
      if (key?.toLowerCase() !== 'q') continue;
      const parsed = Number(value);
      if (Number.isFinite(parsed)) q = parsed;
    }
    if (q <= 0) continue;
    if (!best || q > best.q || (q === best.q && index < best.index)) {
      best = { locale, q, index };
    }
  }
  return best?.locale ?? null;
}

/**
 * Cookie wins. With no cookie, French Accept-Language renders French.
 * Everything else, including a crawler with no language, renders English.
 */
export function docsLocaleForRequest(
  cookieValue: string | undefined | null,
  acceptLanguage: string | null | undefined,
): Language {
  if (cookieValue && DOCS_LOCALES.has(cookieValue)) return cookieValue as Language;
  return docsLocaleFromAcceptLanguage(acceptLanguage) ?? 'en';
}

export function docsLocaleFromCookieValue(
  value: string | undefined | null,
): Language {
  return parseDocsLang(value);
}

export function isDocsInternalLocalePath(pathname: string): boolean {
  const normalized = normalizeDocsPath(pathname);
  return (
    normalized === DOCS_INTERNAL_LOCALE_PREFIX ||
    normalized.startsWith(`${DOCS_INTERNAL_LOCALE_PREFIX}/`)
  );
}

export function parseDocsInternalLocalePath(pathname: string): {
  locale: Language;
  pathname: string;
} | null {
  const segments = normalizeDocsPath(pathname).split('/').filter(Boolean);
  if (segments[0] !== 'l') return null;
  const lang = segments[1];
  if (!lang || !DOCS_LOCALES.has(lang)) return null;
  const rest = normalizeDocsPath(`/${segments.slice(2).join('/')}`);
  return { locale: lang as Language, pathname: rest };
}

export function buildDocsInternalLocalePath(
  locale: Language,
  pathname: string,
): string {
  const path = normalizeDocsPath(pathname);
  if (path === '/') {
    return `${DOCS_INTERNAL_LOCALE_PREFIX}/${locale}/start/overview`;
  }
  return `${DOCS_INTERNAL_LOCALE_PREFIX}/${locale}${path}`;
}

export function docsLanguageCookieValue(getCookie: {
  get: (name: string) => { value: string } | undefined;
}): string | undefined {
  return getCookie.get(Cookies.Language)?.value;
}

export function docsLocaleFromRequestCookies(getCookie: {
  get: (name: string) => { value: string } | undefined;
}): Language {
  return docsLocaleFromCookieValue(docsLanguageCookieValue(getCookie));
}

export function parseDocsLocalePath(pathname: string): ParsedDocsLocalePath {
  const normalized = normalizeDocsPath(pathname);
  const segments = normalized.split('/').filter(Boolean);
  const first = segments[0];

  if (
    first &&
    // SAFETY: Boundary value matches the asserted domain type at this call site.
    (DOCS_LEGACY_PREFIX_LOCALES as readonly string[]).includes(first)
  ) {
    const stripped = normalizeDocsPath(`/${segments.slice(1).join('/')}`);
    // SAFETY: Boundary value matches the asserted domain type at this call site.
    return { locale: first as DocsLegacyPrefixLocale, pathname: stripped };
  }

  return { locale: null, pathname: normalized };
}

/** Paths are never locale-prefixed; language is cookie-only. */
export function localizeDocsPath(path: string): string {
  return normalizeDocsPath(path);
}

export function buildDocsAlternates(basePath: string): Metadata['alternates'] {
  const origin = getDocsSiteOrigin();
  const normalized = normalizeDocsPath(basePath);
  const url = `${origin}${normalized}`;

  return {
    canonical: url,
    languages: {
      'x-default': url,
    },
  };
}
