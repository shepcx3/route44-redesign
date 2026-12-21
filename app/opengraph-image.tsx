import { ImageResponse } from 'next/og'

import { company } from '@/content/company'
import { locations } from '@/content/locations'
import { DEFAULT_OG_IMAGE } from '@/lib/og/default-image'
import { loadOgFonts } from '@/lib/og/fonts'
import { CropMarks, MetaLine, OG_SIZE, RegistrationMark, Shield, displayStyle, monoStyle, palette, upper } from '@/lib/og/ui'

/**
 * Site-wide Open Graph image (1200×630 PNG, prerendered at build).
 * Typographic only, so PNG stays small and crisp.
 *
 * Nested pages without their own opengraph-image must pass DEFAULT_OG_IMAGE
 * to buildMetadata, or Next drops this image for them (see lib/og/default-image.ts).
 */
/** Built once at build time (also required for the static GitHub Pages export). */
export const dynamic = 'force-static'

export const alt = DEFAULT_OG_IMAGE.alt
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image() {
  const { fonts } = await loadOgFonts()
  const taglineLines = company.tagline.split(/(?<=\.)\s+/)
  const cities = locations.map((location) => `${location.city}, ${location.province}`).join(' · ')

  const cell = (label: string, value: string, options: { grow?: number; last?: boolean } = {}) => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        flexGrow: options.grow ?? 0,
        padding: '12px 22px 13px',
        borderRight: options.last ? 'none' : `1px solid ${palette.rule}`,
      }}
    >
      <div style={monoStyle(12, palette.steel)}>{upper(label)}</div>
      <div style={{ ...monoStyle(16), marginTop: 7, whiteSpace: 'nowrap' }}>{upper(value)}</div>
    </div>
  )

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: palette.carbon,
          padding: '66px 72px 62px',
        }}
      >
        <CropMarks />
        <RegistrationMark size={24} style={{ position: 'absolute', right: 52, top: 288 }} />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <MetaLine parts={[company.legalName]} size={18} />
          <div style={monoStyle(18, palette.steel)}>{upper(company.descriptor)}</div>
        </div>
        <div style={{ height: 1, backgroundColor: palette.rule, marginTop: 20 }} />

        <div style={{ display: 'flex', flexGrow: 1, alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {taglineLines.map((line) => (
              <div key={line} style={{ ...displayStyle(124), lineHeight: 0.88 }}>
                {upper(line)}
              </div>
            ))}
            <div style={{ ...monoStyle(16, palette.steel), marginTop: 22 }}>
              DESIGN · PRINT · FABRICATION · EXPERIENTIAL · VEHICLES · LOGISTICS
            </div>
          </div>
          <div style={{ display: 'flex', marginRight: 40 }}>
            <Shield height={250} />
          </div>
        </div>

        <div style={{ display: 'flex', border: `1px solid ${palette.rule}` }}>
          {cell('Locations', cities, { grow: 1 })}
          {cell('Email', company.email)}
          {cell('Web', 'route44.ca', { last: true })}
        </div>
      </div>
    ),
    { ...size, fonts },
  )
}
