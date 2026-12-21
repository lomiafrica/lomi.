/* @proprietary license */

import { source } from '@/lib/utils/source';
import { generateOGImage } from '@/lib/og/mono';
import type { Language } from '@/lib/i18n/config';
import { parseDocsLang } from '@/lib/utils/docs-routing';

export const revalidate = false;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string[] }> },
) {
  const { slug } = await params;
  const [localeSegment, ...localizedSlug] = slug;
  const locale: Language = parseDocsLang(localeSegment);
  const page = source.getPage(localizedSlug.slice(0, -1), locale);
  if (!page) {
    return new Response('Not found', {
      status: 404,
      headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' },
    });
  }

  return generateOGImage({
    title: page.data.title,
    description: page.data.description,
  });
}

export function generateStaticParams(): {
  slug: string[];
}[] {
  return (['en', 'fr', 'es', 'pt', 'zh'] as const).flatMap((locale) =>
    source.getPages(locale).map((page) => ({
      slug: [locale, ...page.slugs, 'image.png'],
    })),
  );
}
