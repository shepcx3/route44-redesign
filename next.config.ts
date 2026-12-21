import type { NextConfig } from 'next'
import { legacyRedirects } from './config/redirects'

const isDev = process.env.NODE_ENV !== 'production'

/**
 * Static export for the GitHub Pages preview: NEXT_PUBLIC_STATIC_EXPORT=1 and
 * NEXT_PUBLIC_BASE_PATH=/<repository>, set only by .github/workflows/pages.yml.
 * GitHub Pages serves plain files, so that build has no inquiry API (the
 * workflow leaves app/api out), no custom headers or redirects and no image
 * optimizer, and each page is written as <route>/index.html. Vercel and
 * route44.ca use the normal server build.
 */
const staticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === '1'
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '')

/**
 * Search indexing is OFF unless explicitly enabled for the production domain.
 * Previews, staging and local builds always send `X-Robots-Tag: noindex`.
 */
const indexingEnabled = process.env.SITE_INDEXING === 'enabled'

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? ' ws: wss:' : ''}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ['upgrade-insecure-requests']),
].join('; ')

const securityHeaders = [
  { key: 'Content-Security-Policy', value: contentSecurityPolicy },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'DENY' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
  },
  ...(indexingEnabled ? [] : [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }]),
]

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  typedRoutes: true,
  images: {
    formats: ['image/avif', 'image/webp'],
    qualities: [55, 70, 80, 90],
    deviceSizes: [640, 750, 828, 1080, 1280, 1440, 1920, 2560, 3840],
    imageSizes: [32, 64, 96, 128, 256, 384],
    minimumCacheTTL: 60 * 60 * 24 * 365,
    unoptimized: staticExport,
  },
  ...(basePath ? { basePath } : {}),
  ...(staticExport
    ? { output: 'export' as const, trailingSlash: true }
    : {
        async headers() {
          return [
            { source: '/:path*', headers: securityHeaders },
            {
              source: '/fonts/:path*',
              headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
            },
          ]
        },
        async redirects() {
          return legacyRedirects.map((r) => ({ ...r, permanent: true }))
        },
      }),
}

export default nextConfig
