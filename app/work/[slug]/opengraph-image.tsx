import { notFound } from 'next/navigation'
import { ImageResponse } from 'next/og'

import { getProject, projects } from '@/content/projects'
import { WORK_CATEGORIES } from '@/content/types'
import { SHIELD_ASPECT } from '@/lib/brand/shield'
import { coverPhoto, toJpegResponse } from '@/lib/og/assets'
import { fitText, sanitizeForFont } from '@/lib/og/font-metrics'
import { loadOgFonts } from '@/lib/og/fonts'
import { CropMarks, MetaLine, OG_SIZE, Shield, displayStyle, monoStyle, palette, upper } from '@/lib/og/ui'
import { projectDisplayName } from '@/lib/schema'

/**
 * Case-study Open Graph image: the project's cover photo, with the title over
 * a darkened band. Prerendered for every project at build (generateStaticParams
 * is re-exported by Next's image route); unknown slugs 404.
 * Encoded as JPEG: a photo as PNG would be well over 1 MB.
 */
export const alt = 'Route44 project photograph with the project name, discipline and Route 44 shield.'
export const size = OG_SIZE
export const contentType = 'image/jpeg'

export const dynamicParams = false

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }))
}

const PAD_X = 52
const SHIELD_HEIGHT = 132
/** Title column width: canvas − padding − divider gutter − shield. */
const TITLE_WIDTH = OG_SIZE.width - PAD_X * 2 - 81 - Math.round(SHIELD_HEIGHT * SHIELD_ASPECT)

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = getProject(slug)
  if (!project) notFound()
  const cover = project.media[0]
  if (!cover) throw new Error(`Project "${slug}" has no cover image.`)

  const [{ fonts, display }, photo] = await Promise.all([
    loadOgFonts(),
    coverPhoto(cover.src, { ...OG_SIZE, position: cover.position }),
  ])

  const title = upper(sanitizeForFont(projectDisplayName(project), display))
  const oneLine = fitText(title, { metrics: display, maxWidth: TITLE_WIDTH, maxLines: 1, sizes: [100, 92, 84] })
  const fitted = oneLine.truncated
    ? fitText(title, { metrics: display, maxWidth: TITLE_WIDTH, maxLines: 2, sizes: [80, 74, 68, 62, 56, 50, 46] })
    : oneLine

  const category = WORK_CATEGORIES.find((entry) => entry.value === project.categories[0])?.label ?? 'Work'

  const image = new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', position: 'relative', display: 'flex', backgroundColor: palette.carbon }}>
        <img src={photo} width={OG_SIZE.width} height={OG_SIZE.height} alt="" style={{ position: 'absolute', left: 0, top: 0 }} />

        <CropMarks color={palette.paper} />

        {cover.kind === 'render' ? (
          <div
            style={{
              position: 'absolute',
              left: 52,
              top: 52,
              display: 'flex',
              backgroundColor: palette.carbon,
              padding: '9px 14px 8px',
              ...monoStyle(15),
            }}
          >
            CONCEPT RENDER
          </div>
        ) : null}

        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            alignItems: 'stretch',
            backgroundColor: 'rgba(11, 11, 11, 0.88)',
            borderTop: `2px solid ${palette.signal}`,
            padding: `28px ${PAD_X}px 34px`,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', width: TITLE_WIDTH }}>
            <MetaLine parts={['Route44', 'Work', category]} size={17} />
            <div style={{ display: 'flex', flexDirection: 'column', marginTop: 16 }}>
              {fitted.lines.map((line, index) => (
                <div key={index} style={{ ...displayStyle(fitted.fontSize), whiteSpace: 'nowrap' }}>
                  {line}
                </div>
              ))}
            </div>
          </div>
          <div style={{ width: 1, backgroundColor: palette.rule, marginLeft: 40, marginRight: 40 }} />
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Shield height={SHIELD_HEIGHT} />
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  )
  return toJpegResponse(image)
}
