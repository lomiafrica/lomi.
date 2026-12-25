/* @proprietary license */

import Link from 'fumadocs-core/link';
import type { Language } from '@/lib/i18n/config';
import { t as translate } from '@/lib/i18n/translations';

const SANDBOX = 'https://sandbox.api.lomi.africa';
const LIVE = 'https://api.lomi.africa';

/**
 * Auth + base URLs once for every REST operation page (replaces the repeated
 * Authentication / Base URLs blocks that used to live in each MDX file).
 */
export function DocsApiChrome({ locale }: { locale: Language }) {
  return (
    <aside className="docs-api-chrome not-prose mb-6 rounded-lg border border-fd-border bg-fd-secondary/40 px-4 py-3 text-sm text-fd-muted-foreground">
      <p className="m-0">
        {translate('api.chrome.auth', locale)}{' '}
        <Link
          href="/api/authentication"
          className="font-medium text-fd-foreground underline-offset-2 hover:underline"
        >
          {translate('api.chrome.authLink', locale)}
        </Link>
        . {translate('api.chrome.keys', locale)}
      </p>
      <dl className="docs-api-chrome-urls mt-2 mb-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt>{translate('api.chrome.sandbox', locale)}</dt>
        <dd className="m-0">
          <code className="text-fd-foreground">{SANDBOX}</code>
        </dd>
        <dt>{translate('api.chrome.live', locale)}</dt>
        <dd className="m-0">
          <code className="text-fd-foreground">{LIVE}</code>
        </dd>
      </dl>
    </aside>
  );
}
