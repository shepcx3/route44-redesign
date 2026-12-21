import type { MetadataRoute } from 'next'

import { company } from '@/content/company'
import { basePath, publicPath } from '@/lib/base-path'

/**
 * Web app manifest (served at /manifest.webmanifest).
 * Icons are generated from the traced shield by `node scripts/generate-icons.mjs`.
 */
/** Built once at build time (also required for the static GitHub Pages export). */
export const dynamic = 'force-static'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: `${basePath}/`,
    name: company.legalName,
    short_name: company.name,
    description: company.positioning,
    lang: 'en-CA',
    start_url: `${basePath}/`,
    scope: `${basePath}/`,
    display: 'standalone',
    background_color: '#0B0B0B',
    theme_color: '#0B0B0B',
    icons: [
      { src: publicPath('/icons/icon-192.png'), sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: publicPath('/icons/icon-512.png'), sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: publicPath('/icons/icon-maskable-512.png'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
