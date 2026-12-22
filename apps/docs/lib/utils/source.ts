/* @proprietary license */

import type { InferMetaType, InferPageType } from 'fumadocs-core/source';
import { loader } from 'fumadocs-core/source';
import {
  Banknote,
  Blocks,
  BookOpen,
  Bot,
  Building2,
  Code,
  Compass,
  CreditCard,
  Landmark,
  MessageSquare,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Terminal,
  Wallet,
  type LucideIcon,
} from 'lucide-react';
import { transformerOpenAPI } from 'fumadocs-openapi/server';
import { createElement } from 'react';
import { docs } from '@/.source/server';
import { fumadocsI18n } from '@/lib/i18n/fumadocs';

const DOCS_ICONS: Record<string, LucideIcon> = {
  Banknote,
  Blocks,
  BookOpen,
  Bot,
  Building2,
  Code,
  Compass,
  CreditCard,
  Landmark,
  MessageSquare,
  Receipt,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  Terminal,
  Wallet,
};

function createDocsSource() {
  return loader({
    baseUrl: '/',
    i18n: fumadocsI18n,
    icon(icon) {
      const Icon = icon ? DOCS_ICONS[icon] : undefined;
      if (Icon) return createElement(Icon);
    },
    source: docs.toFumadocsSource(),
    pageTree: {
      // @ts-expect-error Fumadocs generic mismatch between generated source and transformer types.
      transformers: [transformerOpenAPI()],
    },
  });
}

type DocsSource = ReturnType<typeof createDocsSource>;

let cachedSource: DocsSource | null = null;

function getDocsSource(): DocsSource {
  cachedSource ??= createDocsSource();
  return cachedSource;
}

// Defer building the 5-locale Fumadocs page tree until the first request so
// Cloudflare Worker startup stays well under the 400ms CPU limit.
export const source: DocsSource = new Proxy({} as DocsSource, {
  get(_target, prop, receiver) {
    const instance = getDocsSource();
    const value = Reflect.get(instance, prop, receiver);
    return typeof value === 'function' ? value.bind(instance) : value;
  },
});

export type Page = InferPageType<DocsSource>;
export type Meta = InferMetaType<DocsSource>;
