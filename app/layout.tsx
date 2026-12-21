import type { Metadata, Viewport } from 'next'

import './globals.css'

import { ShieldSymbol } from '@/components/brand/route44-mark'
import { SiteFooter } from '@/components/layout/site-footer'
import { SiteHeader } from '@/components/layout/site-header'
import { Cursor } from '@/components/motion/cursor'
import { RevealObserver } from '@/components/motion/reveal-observer'
import { SmoothScroll } from '@/components/motion/smooth-scroll'
import { JsonLd } from '@/components/seo/json-ld'
import { company } from '@/content/company'
import { fontVariables } from '@/lib/fonts'
import { organizationSchema, schemaGraph, websiteSchema } from '@/lib/schema'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: 'Route44 — Experiential Production, Fabrication & Print',
    template: '%s — Route44',
  },
  description: company.positioning,
  applicationName: site.name,
  authors: [{ name: site.legalName }],
  creator: site.legalName,
  publisher: site.legalName,
  formatDetection: { telephone: false, address: false, email: false },
  robots: site.indexable ? { index: true, follow: true } : { index: false, follow: false, nocache: true },
  openGraph: { siteName: site.legalName, locale: site.locale, type: 'website' },
  twitter: { card: 'summary_large_image' },
}

export const viewport: Viewport = {
  themeColor: '#0b0b0b',
  colorScheme: 'dark',
  viewportFit: 'cover',
}

/**
 * Runs before first paint:
 * - `js`: enables reveal styles (content stays visible without JS);
 * - `intro-play` / `intro-seen`: the intro plays once per session and only
 *   when the session starts on the homepage;
 * - `lite`: Save-Data is on, or the device reports ≤ 2 GB of memory or ≤ 2 CPU
 *   cores. Smooth scrolling, the custom cursor, magnetic buttons, parallax and
 *   the pinned horizontal sequence then stay off (see lib/device.ts).
 */
const bootScript = `(function(){var d=document.documentElement,c=d.classList,n=navigator;c.add('js');try{var x=n.connection;if((x&&x.saveData)||(n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=2)){c.add('lite')}}catch(e){}try{var k='r44-intro',s=window.sessionStorage;if(s.getItem(k)||location.pathname!=='/'){c.add('intro-seen')}else{c.add('intro-play');setTimeout(function(){c.add('intro-seen')},1300);setTimeout(function(){c.remove('intro-play')},2900)}s.setItem(k,'1')}catch(e){c.add('intro-seen')}})();`

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en-CA" className={fontVariables} suppressHydrationWarning data-scroll-behavior="smooth">
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <JsonLd data={schemaGraph([organizationSchema(), websiteSchema()])} />
        <ShieldSymbol />
        <div aria-hidden="true" className="r44-scroll-progress" />
        <SiteHeader />
        <main id="main" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <SiteFooter />
        <SmoothScroll />
        <RevealObserver />
        <Cursor />
      </body>
    </html>
  )
}
