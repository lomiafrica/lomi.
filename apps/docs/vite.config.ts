import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import vinext from 'vinext';
import { cloudflare } from '@cloudflare/vite-plugin';
import { kvDataAdapter } from '@vinext/cloudflare/cache/kv-data-adapter';
import { staticAssetsAdapter } from '@vinext/cloudflare/cache/static-assets-adapter';
import { imagesOptimizer } from '@vinext/cloudflare/images/images-optimizer';
import mdx from 'fumadocs-mdx/vite';
import * as sourceConfig from './source.config';

export default defineConfig(async () => ({
  resolve: {
    alias: [
      // Runtime DynamicCodeBlock / fumadocs-core highlight only needs web languages;
      // shiki's full bundle pulls ~200 grammars (emacs-lisp, cobol, etc.) into the
      // Cloudflare Worker and pushes the 5-language docs bundle over the 63.9 MiB cap.
      { find: /^shiki(\/bundle\/full)?$/, replacement: 'shiki/bundle/web' },
    ],
  },
  build: {
    // Worker uploads cap encoded sourcemaps at 60 MiB; the docs bundle alone exceeds that.
    sourcemap: false,
  },
  plugins: [
    // Vite inlines @import before PostCSS, so Tailwind never saw @theme,
    // @plugin, @apply, or @variant inside fumadocs css. This plugin compiles
    // that graph first. PostCSS stays for `next build`.
    tailwindcss(),
    await mdx(sourceConfig),
    vinext({
      prerender: true,
      cache: { cdn: staticAssetsAdapter(), data: kvDataAdapter() },
      images: { optimizer: imagesOptimizer() },
    }),
    cloudflare({
      viteEnvironment: {
        name: 'rsc',
        childEnvironments: ['ssr'],
      },
    }),
  ],
}));
