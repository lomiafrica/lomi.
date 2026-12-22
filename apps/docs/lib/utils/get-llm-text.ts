/* @proprietary license */

import { remark } from 'remark';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import { remarkInclude } from 'fumadocs-mdx/config';
import { type Page } from '@/lib/utils/source';
import { getDocsSiteOrigin } from '@/lib/utils/metadata';
import { remarkNpm } from 'fumadocs-core/mdx-plugins';
import fs from 'node:fs/promises';
import path from 'node:path';
import {
  isJsonObject,
  isString,
  readString,
  type JsonObject,
} from '@lomi./shared';

let cachedProcessor: ReturnType<typeof createProcessor> | null = null;

function createProcessor() {
  return remark()
    .use(remarkMdx)
    .use(remarkInclude)
    .use(remarkGfm)
    .use(remarkNpm);
}

function getProcessor() {
  cachedProcessor ??= createProcessor();
  return cachedProcessor;
}

function isMissingFile(error: unknown): error is Error | JsonObject {
  if (error instanceof Error) {
    if ('code' in error && isString(error.code) && error.code === 'ENOENT') {
      return true;
    }
    return error.message.includes('no such file or directory');
  }
  if (isJsonObject(error)) {
    return readString(error, 'code') === 'ENOENT';
  }
  return false;
}

function resolvePageFile(page: Page): string {
  if (!page.absolutePath) {
    throw new Error(`Page ${page.url} has no absolutePath`);
  }
  if (path.isAbsolute(page.absolutePath)) {
    return page.absolutePath;
  }
  return path.join(/*turbopackIgnore: true*/ process.cwd(), page.absolutePath);
}

async function readPageMdx(filePath: string): Promise<string> {
  try {
    return await fs.readFile(filePath, 'utf8');
  } catch (error) {
    if (!isMissingFile(error)) throw error;
    const englishFallback = filePath.replace(/\.fr\.mdx$/i, '.mdx');
    if (englishFallback !== filePath) {
      return await fs.readFile(englishFallback, 'utf8');
    }
    throw error;
  }
}

export async function getLLMText(page: Page) {
  try {
    const filePath = resolvePageFile(page);
    const processed = await getProcessor().process({
      path: filePath,
      value: await readPageMdx(filePath),
    });

    const origin = getDocsSiteOrigin();

    return `# ${page.data.title}
Source: ${origin}${page.url}

${page.data.description ?? ''}

${processed.value}`;
  } catch (error) {
    if (!isMissingFile(error)) throw error;
    return getLLMTextFallback(page);
  }
}

/** Title and description only, when the MDX file is missing from the runtime bundle. */
export function getLLMTextFallback(page: Page): string {
  const origin = getDocsSiteOrigin();
  return `# ${page.data.title}
Source: ${origin}${page.url}

${page.data.description ?? ''}
`;
}
