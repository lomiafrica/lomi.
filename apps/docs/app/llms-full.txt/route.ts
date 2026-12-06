/* @proprietary license */

import { source } from '@/lib/utils/source';
import { getLLMText, getLLMTextFallback } from '@/lib/utils/get-llm-text';

export const revalidate = false;

export async function GET() {
  const pages = source
    .getPages('en')
    .filter((file) => file.slugs[0] !== 'openapi');
  const scanned = await Promise.all(
    pages.map(async (page) => {
      try {
        return await getLLMText(page);
      } catch {
        return getLLMTextFallback(page);
      }
    }),
  );

  return new Response(scanned.join('\n\n'));
}
