/* @proprietary license */

'use client';

import { RootProvider } from 'fumadocs-ui/provider/next';
import dynamic from 'next/dynamic';
import { useEffect, type ReactNode } from 'react';
import { useTheme } from 'fumadocs-ui/provider/base';
import { TooltipProvider } from '@radix-ui/react-tooltip';
import {
  TranslationProvider,
  useTranslation,
} from '@/lib/utils/translation-context';
import { Toaster } from 'sonner';
import type { Language } from '@/lib/i18n/config';
import { languages } from '@/lib/i18n/config';
import { t as translate } from '@/lib/i18n/translations';
import { DocsWorkspaceProvider } from '@/lib/docs/workspace-context';
import { isString, adoptLegacyAuthCookies } from '@lomi./shared';
import { registerDocsStaleChunkRecovery } from '@/lib/runtime/stale-chunk-recovery';

const SearchDialog = dynamic(() => import('@/components/ui/search'), {
  ssr: false,
});

export function Provider({
  children,
  initialLanguage = 'en',
}: {
  children: ReactNode;
  initialLanguage?: Language;
}) {
  useEffect(() => {
    registerDocsStaleChunkRecovery();
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    if (supabaseUrl) {
      adoptLegacyAuthCookies({ supabaseUrl });
    }

    const urlParams = new URLSearchParams(window.location.search);
    const uwuParam = urlParams.get('uwu');

    if (isString(uwuParam)) {
      localStorage.setItem('uwu', uwuParam);
    }

    const item = localStorage.getItem('uwu');

    if (item === 'true') {
      document.documentElement.classList.add('uwu');
    } else {
      document.documentElement.classList.remove('uwu');
    }
  }, []);

  return (
    <TranslationProvider initialLanguage={initialLanguage}>
      <RootProviderWithLanguage>{children}</RootProviderWithLanguage>
    </TranslationProvider>
  );
}

function RootProviderWithLanguage({ children }: { children: ReactNode }) {
  const { currentLanguage, setLanguage } = useTranslation();
  const t = (key: string) => translate(key, currentLanguage);

  return (
    <RootProvider
      search={{
        SearchDialog,
      }}
      theme={{
        storageKey: 'lomi-theme',
        defaultTheme: 'light',
        enableSystem: true,
        disableTransitionOnChange: false,
      }}
      i18n={{
        locale: currentLanguage,
        locales: languages.map((lang) => ({
          locale: lang.code,
          name: lang.name,
        })),
        onLocaleChange: (locale) => {
          if (locale === 'en' || locale === 'fr') setLanguage(locale);
        },
        translations: {
          search: t('search.search'),
          searchNoResult: t('ui.searchNoResult'),
          toc: t('ui.toc'),
          tocNoHeadings: t('ui.tocNoHeadings'),
          lastUpdate: t('ui.lastUpdate'),
          chooseLanguage: t('ui.chooseLanguage'),
          nextPage: t('ui.nextPage'),
          previousPage: t('ui.previousPage'),
          chooseTheme: t('ui.chooseTheme'),
          editOnGithub: t('ui.editOnGithub'),
        },
      }}
    >
      <SystemThemeSync />
      <TooltipProvider>
        <DocsWorkspaceProvider>
          {children}
          <Toaster />
        </DocsWorkspaceProvider>
      </TooltipProvider>
    </RootProvider>
  );
}

/**
 * next-themes writes a single `color-scheme`, which freezes
 * `prefers-color-scheme`. While the choice is System, keep both schemes so an
 * OS change updates the page.
 */
function SystemThemeSync() {
  const { theme } = useTheme();

  useEffect(() => {
    if (theme !== 'system') return;
    const root = document.documentElement;
    root.style.colorScheme = 'light dark';
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      root.style.colorScheme = 'light dark';
      const dark = media.matches;
      root.classList.remove('light', 'dark');
      root.classList.add(dark ? 'dark' : 'light');
    };
    apply();
    const later = window.setTimeout(apply, 0);
    media.addEventListener('change', apply);
    return () => {
      window.clearTimeout(later);
      media.removeEventListener('change', apply);
    };
  }, [theme]);

  return null;
}
