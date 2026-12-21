import { notFound } from 'next/navigation'
import { ImageResponse } from 'next/og'

import { getService, serviceDetailSlugs } from '@/content/services'
import { coverPhoto, toJpegResponse } from '@/lib/og/assets'
import { fitText, sanitizeForFont } from '@/lib/og/font-metrics'
import { loadOgFonts } from '@/lib/og/fonts'
import { CropMarks, MetaLine, OG_SIZE, RegistrationMark, Shield, displayStyle, monoStyle, palette, upper } from '@/lib/og/ui'

/**
 * Service Open Graph image: a typographic panel (number, name, headline) beside
 * the service's first photograph. Prerendered for the seven /services/[slug]
 * pages at build; Rentals has its own page at /rentals and uses the site image.
 */
export const alt = 'Route44 service card: the service name and headline beside a production photograph, with the Route 44 shield.'
export const size = OG_SIZE
export const contentType = 'image/jpeg'

export const dynamicParams = false

export function generateStaticParams() {
  return serviceDetailSlugs.map((slug) => ({ slug }))
}

const PHOTO_WIDTH = 470
const PANEL_PAD_X = 64
const NAME_WIDTH = OG_SIZE.width - PHOTO_WIDTH - PANEL_PAD_X * 2

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const service = getService(slug)
  if (!service || !serviceDetailSlugs.includes(service.slug)) notFound()
  const media = service.media[0]

  const [{ fonts, display, mono }, photo] = await Promise.all([
    loadOgFonts(),
    media ? coverPhoto(media.src, { width: PHOTO_WIDTH, height: OG_SIZE.height, position: media.position }) : null,
  ])

  const name = fitText(upper(sanitizeForFont(service.name, display)), {
    metrics: display,
    maxWidth: NAME_WIDTH,
    maxLines: 2,
    sizes: [124, 116, 108, 100, 92, 84, 76],
  })
  const headline = fitText(sanitizeForFont(service.headline, mono), {
    metrics: mono,
    maxWidth: NAME_WIDTH,
    maxLines: 2,
    sizes: [24, 22, 20],
    letterSpacing: 0.02,
  })
  const total = String(serviceDetailSlugs.length).padStart(2, '0')

  const image = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', backgroundColor: palette.carbon }}>
        <div
          style={{
            width: OG_SIZE.width - (photo ? PHOTO_WIDTH : 0),
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: `66px ${PANEL_PAD_X}px 58px`,
          }}
        >
          <MetaLine parts={['Route44', 'Services', `${service.number} of ${total}`]} size={18} />

          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {name.lines.map((line, index) => (
              <div key={index} style={{ ...displayStyle(name.fontSize), lineHeight: 0.88, whiteSpace: 'nowrap' }}>
                {line}
              </div>
            ))}
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: 26 }}>
              {headline.lines.map((line, index) => (
                <div key={index} style={{ ...monoStyle(headline.fontSize, palette.steel), letterSpacing: headline.fontSize * 0.02 }}>
                  {line}
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', borderTop: `1px solid ${palette.rule}`, paddingTop: 22 }}>
            <Shield height={58} />
            <div style={{ display: 'flex', flexDirection: 'column', marginLeft: 20 }}>
              <div style={monoStyle(16)}>ROUTE44.CA</div>
              <div style={{ ...monoStyle(13, palette.steel), marginTop: 6 }}>DESIGN · PRINT · BUILD · INSTALL</div>
            </div>
          </div>
        </div>

        {photo ? (
          <div style={{ position: 'relative', width: PHOTO_WIDTH, height: '100%', display: 'flex' }}>
            <img src={photo} width={PHOTO_WIDTH} height={OG_SIZE.height} alt="" />
            <CropMarks width={PHOTO_WIDTH} height={OG_SIZE.height} inset={34} color={palette.paper} />
            <RegistrationMark size={22} color={palette.paper} style={{ position: 'absolute', right: 20, bottom: 20 }} />
            <div
              style={{
                position: 'absolute',
                left: 34,
                bottom: 34,
                display: 'flex',
                backgroundColor: palette.carbon,
                padding: '8px 12px 7px',
                ...monoStyle(14),
              }}
            >
              {`FIG. ${service.number}${media?.kind === 'render' ? ' — RENDER' : ''}`}
            </div>
          </div>
        ) : null}
      </div>
    ),
    { ...size, fonts },
  )
  return toJpegResponse(image)
}
