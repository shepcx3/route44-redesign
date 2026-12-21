import { Barlow, Barlow_Condensed, IBM_Plex_Mono } from 'next/font/google'

/**
 * Barlow was drawn from the signage of California highways and licence plates —
 * a road-born grotesk for a company named after a highway. Condensed for display,
 * regular width for reading. IBM Plex Mono carries the technical layer
 * (spec labels, coordinates, part numbers). All three are SIL Open Font License.
 */
export const barlowCondensed = Barlow_Condensed({
  subsets: ['latin'],
  weight: ['600', '800'],
  variable: '--font-barlow-condensed',
  display: 'swap',
})

export const barlow = Barlow({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-barlow',
  display: 'swap',
})

export const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-plex-mono',
  display: 'swap',
  preload: false,
})

export const fontVariables = [barlowCondensed.variable, barlow.variable, plexMono.variable].join(' ')
