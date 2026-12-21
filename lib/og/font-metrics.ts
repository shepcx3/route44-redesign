/**
 * Minimal TrueType reader: advance widths and glyph coverage from the `cmap`
 * (format 4), `hhea` and `hmtx` tables. Used to size Open Graph titles so they
 * never overflow, and to drop characters the font cannot draw (satori would
 * otherwise try to download a fallback font at build time).
 *
 * Kerning is ignored here and also switched off in the copies of the fonts
 * handed to satori (see lib/og/fonts.ts), so measured widths match the drawing.
 */
export type FontMetrics = {
  /** Advance width in em, or `undefined` when the font has no glyph for the code point. */
  advance: (codePoint: number) => number | undefined
  /** Characters drawn with another glyph instead, e.g. where the font's own glyph has broken metrics. */
  substitutions?: ReadonlyMap<string, string>
}

type TableRecord = { offset: number; length: number }

export function parseFontMetrics(
  data: Uint8Array,
  options: { substitutions?: ReadonlyMap<string, string> } = {},
): FontMetrics {
  const view = new DataView(data.buffer, data.byteOffset, data.byteLength)
  const tables = new Map<string, TableRecord>()
  const numTables = view.getUint16(4)
  for (let i = 0; i < numTables; i++) {
    const record = 12 + i * 16
    const tag = String.fromCharCode(
      view.getUint8(record),
      view.getUint8(record + 1),
      view.getUint8(record + 2),
      view.getUint8(record + 3),
    )
    tables.set(tag, { offset: view.getUint32(record + 8), length: view.getUint32(record + 12) })
  }

  const table = (tag: string): TableRecord => {
    const found = tables.get(tag)
    if (!found) throw new Error(`Font is missing the "${tag}" table`)
    return found
  }

  const unitsPerEm = view.getUint16(table('head').offset + 18)
  const numberOfHMetrics = view.getUint16(table('hhea').offset + 34)
  const hmtx = table('hmtx').offset

  // Find a Unicode BMP subtable in format 4 (Windows Unicode BMP or any Unicode platform).
  const cmap = table('cmap').offset
  let subtable = -1
  for (let i = 0, n = view.getUint16(cmap + 2); i < n; i++) {
    const platform = view.getUint16(cmap + 4 + i * 8)
    const encoding = view.getUint16(cmap + 6 + i * 8)
    const offset = cmap + view.getUint32(cmap + 8 + i * 8)
    if (view.getUint16(offset) === 4 && (platform === 0 || (platform === 3 && encoding === 1))) {
      subtable = offset
      break
    }
  }
  if (subtable < 0) throw new Error('Font has no Unicode cmap (format 4) subtable')

  const segCountX2 = view.getUint16(subtable + 6)
  const endCodes = subtable + 14
  const startCodes = endCodes + segCountX2 + 2
  const idDeltas = startCodes + segCountX2
  const idRangeOffsets = idDeltas + segCountX2

  const glyphIndex = (codePoint: number): number => {
    if (codePoint > 0xffff) return 0
    for (let i = 0; i < segCountX2 / 2; i++) {
      if (codePoint > view.getUint16(endCodes + i * 2)) continue
      const start = view.getUint16(startCodes + i * 2)
      if (codePoint < start) return 0
      const delta = view.getInt16(idDeltas + i * 2)
      const rangeOffset = view.getUint16(idRangeOffsets + i * 2)
      if (rangeOffset === 0) return (codePoint + delta) & 0xffff
      const glyph = view.getUint16(idRangeOffsets + i * 2 + rangeOffset + (codePoint - start) * 2)
      return glyph === 0 ? 0 : (glyph + delta) & 0xffff
    }
    return 0
  }

  const cache = new Map<number, number | undefined>()
  return {
    substitutions: options.substitutions,
    advance(codePoint) {
      if (cache.has(codePoint)) return cache.get(codePoint)
      const glyph = glyphIndex(codePoint)
      const width =
        glyph === 0
          ? undefined
          : view.getUint16(hmtx + Math.min(glyph, numberOfHMetrics - 1) * 4) / unitsPerEm
      cache.set(codePoint, width)
      return width
    },
  }
}

/**
 * Keeps only characters the font can draw: the font's substitutions are applied,
 * accented letters fall back to their base letter (NFKD), anything else is
 * dropped. Whitespace is normalised.
 */
export function sanitizeForFont(text: string, metrics: FontMetrics): string {
  let result = ''
  for (const original of text.normalize('NFC')) {
    const char = metrics.substitutions?.get(original) ?? original
    if (/\s/.test(char)) {
      result += ' '
    } else if (metrics.advance(char.codePointAt(0)!) !== undefined) {
      result += char
    } else {
      for (const part of char.normalize('NFKD')) {
        if (metrics.advance(part.codePointAt(0)!) !== undefined) result += part
      }
    }
  }
  return result.replace(/ {2,}/g, ' ').trim()
}

/** Width of `text` in px at `fontSize`, including `letterSpacing` (in em) after every character. */
export function measureText(text: string, metrics: FontMetrics, fontSize: number, letterSpacing = 0): number {
  let width = 0
  for (const char of text) {
    width += (metrics.advance(char.codePointAt(0)!) ?? 0.5) + letterSpacing
  }
  return width * fontSize
}

export type FittedText = { fontSize: number; lines: string[]; truncated: boolean }

/**
 * Picks the largest size from `sizes` (descending) at which `text`, wrapped on
 * spaces, fits in `maxLines` lines of `maxWidth` px. If nothing fits, the
 * smallest size is used and the last line is truncated with an ellipsis.
 */
export function fitText(
  text: string,
  options: {
    metrics: FontMetrics
    maxWidth: number
    maxLines: number
    sizes: readonly number[]
    letterSpacing?: number
  },
): FittedText {
  const { metrics, maxWidth, maxLines, sizes, letterSpacing = 0 } = options
  const words = text.split(' ').filter(Boolean)
  const fits = (line: string, size: number) => measureText(line, metrics, size, letterSpacing) <= maxWidth

  const wrap = (size: number): string[] => {
    const lines: string[] = []
    let current = ''
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word
      if (!current || fits(candidate, size)) {
        current = candidate
      } else {
        lines.push(current)
        current = word
      }
    }
    if (current) lines.push(current)
    return lines
  }

  for (const size of sizes) {
    const lines = wrap(size)
    if (lines.length <= maxLines && lines.every((line) => fits(line, size))) return { fontSize: size, lines, truncated: false }
  }

  const fontSize = sizes.at(-1) ?? 48
  const wrapped = wrap(fontSize)
  const kept = wrapped.slice(0, maxLines)
  const truncate = (line: string) => {
    let shortened = line
    while (shortened.length > 1 && !fits(`${shortened}…`, fontSize)) shortened = shortened.slice(0, -1).trimEnd()
    return `${shortened}…`
  }
  return {
    fontSize,
    truncated: true,
    lines: kept.map((line, index) => {
      const cutOff = index === kept.length - 1 && wrapped.length > maxLines
      return cutOff || !fits(line, fontSize) ? truncate(line) : line
    }),
  }
}
