import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import type { ImageResponse } from 'next/og'

import { type FontMetrics, parseFontMetrics } from './font-metrics'

/**
 * Fonts for Open Graph images, read from assets/fonts (SIL OFL 1.1, licences
 * alongside the files). next/font cannot feed ImageResponse, so the TTFs are
 * committed and read with fs once per process.
 */
export const DISPLAY_FAMILY = 'Barlow Condensed'
export const MONO_FAMILY = 'IBM Plex Mono'

type ImageResponseOptions = NonNullable<ConstructorParameters<typeof ImageResponse>[1]>
type OgFont = NonNullable<ImageResponseOptions['fonts']>[number]

export type OgFonts = {
  /** Pass as `fonts` to `new ImageResponse(...)`. */
  fonts: OgFont[]
  display: FontMetrics
  mono: FontMetrics
}

/**
 * Satori positions each word from the sum of its graphemes' advance widths
 * (measured one at a time, so unkerned) but draws the word with opentype.js,
 * which kerns by default. In a tightly kerned display face that leaves a
 * visible gap after words such as "WAVE" or "JAYS". Renaming the kerning
 * tables (GPOS, legacy kern) in a copy of the font makes opentype.js skip
 * them, so the drawn glyphs match the layout. Ligatures (GSUB) are untouched.
 */
function withoutKerning(font: Buffer): Buffer {
  const copy = Buffer.from(font)
  const numTables = copy.readUInt16BE(4)
  for (let index = 0; index < numTables; index += 1) {
    const record = 12 + index * 16
    const tag = copy.toString('latin1', record, record + 4)
    if (tag === 'GPOS' || tag === 'kern') copy.write('_', record, 'latin1')
  }
  return copy
}

/**
 * Barlow Condensed ExtraBold's prime (U+2032, as in "22′ trailer") has a
 * 531-unit advance with a 322-unit right side bearing, which reads as a double
 * space. The straight apostrophe is the usual stand-in for feet and minutes.
 */
const DISPLAY_SUBSTITUTIONS: ReadonlyMap<string, string> = new Map([['\u2032', "'"]])

let loading: Promise<OgFonts> | undefined

export function loadOgFonts(): Promise<OgFonts> {
  loading ??= (async () => {
    const dir = join(process.cwd(), 'assets', 'fonts')
    const [display, mono] = await Promise.all([
      readFile(join(dir, 'barlow-condensed', 'BarlowCondensed-ExtraBold.ttf')),
      readFile(join(dir, 'ibm-plex-mono', 'IBMPlexMono-Medium.ttf')),
    ])
    return {
      fonts: [
        { name: DISPLAY_FAMILY, data: withoutKerning(display), weight: 800, style: 'normal' },
        { name: MONO_FAMILY, data: withoutKerning(mono), weight: 500, style: 'normal' },
      ],
      display: parseFontMetrics(display, { substitutions: DISPLAY_SUBSTITUTIONS }),
      mono: parseFontMetrics(mono),
    }
  })()
  return loading
}
