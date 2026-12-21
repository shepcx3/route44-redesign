import type { MetadataRoute } from 'next'

import { company } from '@/content/company'

/**
 * Web app manifest (served at /manifest.webmanifest).
 * Icons are generated from the traced shield by `node scripts/generate-icons.mjs`.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: company.legalName,
    short_name: company.name,
    description: company.positioning,
    lang: 'en-CA',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#0B0B0B',
    theme_color: '#0B0B0B',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
