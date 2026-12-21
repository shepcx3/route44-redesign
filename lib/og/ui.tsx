/**
 * Shared building blocks for the Open Graph images (rendered by satori via
 * next/og ImageResponse: flexbox only, every multi-child <div> needs
 * `display: flex`, sizes in px).
 *
 * Visual language: production drawings: crop marks, registration marks,
 * mono title-block labels. Flat colours only.
 */
import type { CSSProperties } from 'react'

import { SHIELD_ASPECT, SHIELD_PATH, SHIELD_VIEWBOX } from '@/lib/brand/shield'

import { OG_SIZE } from './default-image'
import { DISPLAY_FAMILY, MONO_FAMILY } from './fonts'

export { OG_SIZE }

export const palette = {
  carbon: '#0B0B0B',
  graphite: '#1C1C1C',
  paper: '#F4F3EF',
  signal: '#FF4D00',
  steel: '#A3A3A3',
  /** Hairlines on carbon. */
  rule: 'rgba(244, 243, 239, 0.22)',
} as const

export function displayStyle(fontSize: number, color: string = palette.paper): CSSProperties {
  return {
    fontFamily: DISPLAY_FAMILY,
    fontWeight: 800,
    fontSize,
    lineHeight: 0.92,
    letterSpacing: fontSize * 0.005,
    color,
  }
}

export function monoStyle(fontSize: number, color: string = palette.paper): CSSProperties {
  return {
    fontFamily: MONO_FAMILY,
    fontWeight: 500,
    fontSize,
    lineHeight: 1.2,
    letterSpacing: fontSize * 0.1,
    color,
  }
}

/** Upper-cases for display the way the brand sets labels. */
export function upper(text: string): string {
  return text.toLocaleUpperCase('en-CA')
}

function shieldSrc(color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SHIELD_VIEWBOX}"><path fill="${color}" fill-rule="evenodd" d="${SHIELD_PATH}"/></svg>`
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`
}

/** The Route 44 shield (traced paths from lib/brand/shield.ts). */
export function Shield({ height, color = palette.paper }: { height: number; color?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- satori renders plain <img>; next/image does not apply here
    <img src={shieldSrc(color)} width={Math.round(height * SHIELD_ASPECT)} height={height} alt="" />
  )
}

/** Small signal-orange square used as the label bullet. */
export function SignalSquare({ size = 14 }: { size?: number }) {
  return <div style={{ width: size, height: size, backgroundColor: palette.signal, flexShrink: 0 }} />
}

/** Mono meta line: ■ ROUTE44 / WORK / EXPERIENTIAL. */
export function MetaLine({ parts, size = 18, color = palette.paper }: { parts: string[]; size?: number; color?: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <SignalSquare size={Math.round(size * 0.72)} />
      <div style={{ ...monoStyle(size, color), marginLeft: Math.round(size * 0.8) }}>{upper(parts.join(' / '))}</div>
    </div>
  )
}

/**
 * Printer's crop marks: short hairlines in the margin, aligned with the
 * corners of a trim box `inset` px inside the canvas.
 */
export function CropMarks({
  width = OG_SIZE.width,
  height = OG_SIZE.height,
  inset = 36,
  length = 22,
  gap = 8,
  weight = 2,
  color = palette.steel,
}: {
  width?: number
  height?: number
  inset?: number
  length?: number
  gap?: number
  weight?: number
  color?: string
}) {
  const marks: CSSProperties[] = []
  for (const [x, dx] of [
    [inset, -1],
    [width - inset, 1],
  ] as const) {
    for (const [y, dy] of [
      [inset, -1],
      [height - inset, 1],
    ] as const) {
      // Horizontal mark, outside the trim box.
      marks.push({
        left: dx < 0 ? x - gap - length : x + gap,
        top: y - weight / 2,
        width: length,
        height: weight,
      })
      // Vertical mark, outside the trim box.
      marks.push({
        left: x - weight / 2,
        top: dy < 0 ? y - gap - length : y + gap,
        width: weight,
        height: length,
      })
    }
  }
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width, height, display: 'flex' }}>
      {marks.map((style, index) => (
        <div key={index} style={{ position: 'absolute', backgroundColor: color, ...style }} />
      ))}
    </div>
  )
}

/** Registration target: a ring with a crosshair that overshoots it. */
export function RegistrationMark({
  size = 30,
  weight = 2,
  color = palette.steel,
  style,
}: {
  size?: number
  weight?: number
  color?: string
  style?: CSSProperties
}) {
  const overshoot = Math.round(size * 0.3)
  const outer = size + overshoot * 2
  return (
    <div style={{ position: 'relative', width: outer, height: outer, display: 'flex', ...style }}>
      <div
        style={{
          position: 'absolute',
          left: overshoot,
          top: overshoot,
          width: size,
          height: size,
          borderRadius: size,
          border: `${weight}px solid ${color}`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: (outer - weight) / 2,
          width: outer,
          height: weight,
          backgroundColor: color,
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: (outer - weight) / 2,
          width: weight,
          height: outer,
          backgroundColor: color,
        }}
      />
    </div>
  )
}
