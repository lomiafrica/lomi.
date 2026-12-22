import { createMDX } from 'fumadocs-mdx/next';

const withMDX = createMDX();

/** Old Build URLs after the folder regroup. Keep these so website, dashboard, and indexed links still resolve. */
const MOVED_DOC_REDIRECTS = [
  ['/build/checkout', '/build/accept/checkout'],
  ['/build/payment-links', '/build/accept/payment-links'],
  ['/build/payment-requests', '/build/accept/payment-requests'],
  ['/build/embed-widget', '/build/accept/embed-widget'],
  ['/build/direct-charges', '/build/accept/direct-charges'],
  ['/build/bnpl', '/build/accept'],
  ['/build/accept/bnpl', '/build/accept'],
  ['/resources/contributing/bnpl-gates', '/start/contributing'],
  ['/build/whatsapp-commerce', '/build/accept/whatsapp-commerce'],
  ['/build/digital-products', '/build/accept/digital-products'],
  ['/build/payments/checkout-behavior', '/build/accept/checkout-behavior'],
  ['/build/payments/lomi-payment-elements', '/build/accept/payment-elements'],
  ['/build/payments/charges', '/build/accept/direct-charges'],
  ['/build/payments/payout-lifecycle', '/build/reliability/payment-lifecycle'],
  ['/build/payments/coupon-logic-examples', '/build/billing/discount-coupons'],
  ['/build/products', '/build/billing/products'],
  ['/build/subscriptions', '/build/billing/subscriptions'],
  ['/build/usage-billing', '/build/billing/usage-billing'],
  ['/build/customer-portal', '/build/billing/customer-portal'],
  ['/build/discount-coupons', '/build/billing/discount-coupons'],
  ['/build/transactions', '/build/money/transactions'],
  ['/build/refunds', '/build/money/refunds'],
  ['/build/disputes', '/build/money/disputes'],
  ['/build/radar', '/build/money/radar'],
  ['/build/payouts', '/build/money/payouts'],
  ['/build/money/stellar', '/build/money/payouts'],
  ['/build/balance-and-settlement', '/build/money/balance-and-settlement'],
  ['/build/webhooks', '/build/reliability'],
  ['/build/advanced-guides', '/build/reliability'],
  [
    '/build/advanced-guides/handling-webhooks',
    '/build/reliability/handling-webhooks',
  ],
  [
    '/build/advanced-guides/webhook-reliability',
    '/build/reliability/handling-webhooks',
  ],
  [
    '/build/advanced-guides/error-handling',
    '/build/reliability/error-handling',
  ],
  [
    '/build/advanced-guides/idempotency-keys',
    '/build/reliability/idempotency-keys',
  ],
  [
    '/build/advanced-guides/security-best-practices',
    '/build/reliability/security-best-practices',
  ],
  ['/build/advanced-guides/testing', '/build/reliability/testing'],
  ['/build/advanced-guides/ci-cd', '/build/reliability/ci-cd'],
  ['/build/cli/overview', '/build/cli'],
  ['/build/tasks', '/start/overview'],
  ['/build/tasks/take-a-payment', '/build/accept/checkout'],
  ['/build/tasks/bill-monthly', '/build/billing/subscriptions'],
  ['/build/tasks/meter-usage', '/build/billing/usage-billing'],
  ['/build/tasks/pay-out', '/build/money/payouts'],
  ['/build/tasks/refunds-and-disputes', '/build/money/refunds'],
  ['/build/tasks/reconcile-settlements', '/build/money/balance-and-settlement'],
  ['/build/guides', '/build/reliability'],
  ['/build/guides/verify-payments', '/build/reliability/verify-payments'],
  ['/build/guides/simulate-errors', '/build/reliability/testing'],
  ['/build/guides/payment-lifecycle', '/build/reliability/payment-lifecycle'],
  ['/resources/support', '/start/support'],
  ['/resources/security', '/build/reliability/security-best-practices'],
  ['/resources/network', '/build/platform/network'],
  ['/resources/network/onboarding-journey', '/build/platform/network'],
  ['/resources/merchant-of-record', '/start/merchant-of-record/pricing'],
  ['/start/merchant-of-record', '/start/merchant-of-record/pricing'],
  [
    '/resources/merchant-of-record/pricing',
    '/start/merchant-of-record/pricing',
  ],
  ['/resources/merchant-of-record/terms', 'https://lomi.africa/terms'],
  ['/start/merchant-of-record/terms', 'https://lomi.africa/terms'],
  ['/resources/merchant-of-record/privacy', 'https://lomi.africa/privacy'],
  ['/start/merchant-of-record/privacy', 'https://lomi.africa/privacy'],
  ['/resources/merchant-of-record/cookies', 'https://lomi.africa/privacy'],
  ['/start/merchant-of-record/cookies', 'https://lomi.africa/privacy'],
  [
    '/resources/merchant-of-record/acceptable-use',
    '/start/merchant-of-record/acceptable-use',
  ],
  [
    '/resources/merchant-of-record/account-reviews',
    '/start/merchant-of-record/account-reviews',
  ],
  [
    '/resources/merchant-of-record/refunds',
    '/build/money/refunds',
  ],
  ['/resources/open-source/open-source', '/start/open-source'],
  ['/resources/open-source/codebase', '/start/open-source'],
  ['/build/accept/embed-widget', '/build/accept/checkout'],
  ['/build/mobile-money', '/build/payment-channels'],
  ['/build/cli/quickstart-command', '/build/cli'],
  ['/build/mcp/connect-in-seconds', '/build/mcp'],
  ['/build/incorporate/api-webhooks', '/build/incorporate'],
  ['/build/reliability/simulate-errors', '/build/reliability/testing'],
  ['/build/reliability/webhook-reliability', '/build/reliability/handling-webhooks'],
  ['/start/cli-quickstart', '/build/cli'],
  ['/start/sdk-quickstart', '/build/sdks'],
  ['/start/merchant-of-record/refunds', '/build/money/refunds'],
  ['/products', '/build/choose-integration'],
  ['/products/nomad', '/build/nomad'],
  ['/products/alize', '/build/alize'],
  ['/products/terminal', '/build/terminal'],
  ['/resources', '/start/open-source'],
  ['/resources/open-source', '/start/open-source'],
  ['/resources/stellar', '/start/open-source/stellar'],
  ['/resources/interledger', '/start/open-source/interledger'],
  ['/resources/pi-spi-sdk', '/start/open-source/pi-spi-sdk'],
  ['/resources/agent-plugin', '/start/open-source/agent-plugin'],
  ['/resources/community', '/start/community'],
  ['/resources/manifesto', '/start/manifesto'],
  ['/resources/contributing/best-practices', '/start/contributing/overview'],
  ['/resources/contributing/using-git', '/start/contributing/overview'],
  ['/resources/contributing', '/start/contributing'],
  ['/resources/contributing/:path*', '/start/contributing/:path*'],
].map(([source, destination]) => ({
  source,
  destination,
  permanent: true,
}));

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  devIndicators: false,
  transpilePackages: ['@lomi./ui', '@lomi./shared'],
  serverExternalPackages: ['prettier'],
  // `/llms.mdx/*` re-reads MDX at request time (locale cookie). Include the
  // content tree so the server does not ENOENT after generateStaticParams.
  outputFileTracingIncludes: {
    '/llms.mdx/[...slug]': ['./content/docs/**/*'],
    '/llms.mdx': ['./content/docs/**/*'],
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production',
  },
  productionBrowserSourceMaps: false,
  compress: true,
  poweredByHeader: false,
  generateEtags: false,
  turbopack: {},
  webpack(webpackConfig) {
    webpackConfig.resolve = webpackConfig.resolve ?? {};
    webpackConfig.resolve.extensionAlias = {
      ...webpackConfig.resolve.extensionAlias,
      '.js': ['.ts', '.tsx', '.js'],
      '.mjs': ['.mts', '.mjs'],
    };
    return webpackConfig;
  },
  async redirects() {
    return [
      {
        source: '/core/introduction/what-is-lomi',
        destination: '/start/overview',
        permanent: true,
      },
      {
        source: '/build/lomi-ui',
        destination: '/build/choose-integration',
        permanent: true,
      },
      {
        source: '/build/lomi-ui/:path*',
        destination: '/build/choose-integration',
        permanent: true,
      },
      {
        source: '/build/billing/customer-portal.zh',
        destination: '/build/billing/customer-portal',
        permanent: true,
      },
      {
        source: '/build/mcp-gsc',
        destination: '/start/overview',
        permanent: true,
      },
      {
        source: '/build/cli/ui',
        destination: '/build/cli',
        permanent: true,
      },
      {
        source: '/build/guides/payment-methods',
        destination: '/build/payment-channels',
        permanent: true,
      },
      {
        source: '/build/cards',
        destination: '/build/payment-methods/cards',
        permanent: true,
      },
      {
        source: '/resources/changelog',
        destination: 'https://lomi.africa/changelog',
        permanent: true,
      },
      ...MOVED_DOC_REDIRECTS,
    ];
  },
  async rewrites() {
    return [
      {
        source: '/:path*.mdx',
        destination: '/llms.mdx/:path*',
      },
    ];
  },
};

const securityHeaders = [
  {
    source: '/(.*)',
    headers: [
      {
        key: 'X-Content-Type-Options',
        value: 'nosniff',
      },
      {
        key: 'X-Frame-Options',
        value: 'DENY',
      },
      {
        key: 'X-XSS-Protection',
        value: '1; mode=block',
      },
      {
        key: 'Referrer-Policy',
        value: 'origin-when-cross-origin',
      },
      {
        key: 'Strict-Transport-Security',
        value: 'max-age=31536000; includeSubDomains',
      },
      {
        key: 'Content-Security-Policy',
        value:
          "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://accounts.google.com https://challenges.cloudflare.com; style-src 'self' 'unsafe-inline' https://accounts.google.com; img-src 'self' data: https://*.supabase.co https://*.google.com https://*.googleusercontent.com https://lh3.googleusercontent.com blob:; font-src 'self' data:; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://accounts.google.com https://*.google.com https://*.googleusercontent.com https://cloud.orama.run https://collections.orama.com https://api.mixpanel.com https://challenges.cloudflare.com https://analytics.lomihq.com; frame-src 'self' https://accounts.google.com https://challenges.cloudflare.com; object-src 'none'; base-uri 'self'; form-action 'self'; upgrade-insecure-requests;",
      },
      {
        key: 'Cross-Origin-Opener-Policy',
        value: 'same-origin-allow-popups',
      },
    ],
  },
  {
    source:
      '/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)',
    headers: [
      {
        key: 'Cache-Control',
        value: 'public, max-age=0, must-revalidate',
      },
    ],
  },
  {
    source: '/sitemap.xml',
    headers: [
      {
        key: 'Content-Type',
        value: 'application/xml',
      },
      {
        key: 'Cache-Control',
        value: 'public, max-age=86400, s-maxage=86400',
      },
    ],
  },
  {
    source: '/robots.txt',
    headers: [
      {
        key: 'Content-Type',
        value: 'text/plain',
      },
      {
        key: 'Cache-Control',
        value: 'public, max-age=86400, s-maxage=86400',
      },
    ],
  },
];

export default withMDX({ ...config, headers: async () => securityHeaders });
