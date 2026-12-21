import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

import type { StaticImageData } from 'next/image'
import sharp from 'sharp'

/**
 * Original photography for Open Graph images.
 *
 * Content files import photos statically (`import cover from '@/assets/work/x/01.jpg'`),
 * which yields a StaticImageData whose `src` is a hashed /_next/static/media URL:
 * no source path, and file names repeat across folders (every project has an
 * `01.jpg`). To get the original bytes, the same folders are imported here with
 * Turbopack's `import.meta.glob`. The bundler resolves both imports of a file to
 * the same module, so each `src` maps back to exactly one source path, with no
 * dependence on file names, hashing or the build output layout. A photo outside
 * these folders fails the build with a clear message instead of rendering the
 * wrong image. (`import.meta.glob` requires Turbopack, the Next.js 16 default.)
 */
const photos = import.meta.glob<StaticImageData>(['/assets/work/**/*.jpg', '/assets/studio/**/*.jpg'], {
  eager: true,
  import: 'default',
})

const sourcePathBySrc = new Map(Object.entries(photos).map(([path, image]) => [image.src, path]))

/**
 * Bytes of the original file behind a statically imported photo.
 *
 * Only called while the Open Graph routes are prerendered at build
 * (generateStaticParams + dynamicParams = false), so the photos are not traced
 * into the server output: `turbopackIgnore` stops Turbopack from treating this
 * dynamic path as a reason to bundle the whole project. If these routes ever
 * render at runtime, ship assets/work and assets/studio with the server.
 */
export async function readSourceImage(image: StaticImageData): Promise<Buffer> {
  const path = sourcePathBySrc.get(image.src)
  if (!path) {
    throw new Error(
      `Open Graph image: ${image.src} is not under assets/work or assets/studio. ` +
        'Add its folder to the import.meta.glob patterns in lib/og/assets.ts.',
    )
  }
  return readFile(join(/* turbopackIgnore: true */ process.cwd(), path))
}

/** CSS `object-position` (`'50% 35%'`, `'center top'`…) as fractions of the overflow. */
function parseObjectPosition(position: string | undefined): [x: number, y: number] {
  let x = 0.5
  let y = 0.5
  const parts = (position ?? '').trim().split(/\s+/).filter(Boolean).slice(0, 2)
  parts.forEach((part, index) => {
    const percent = /^(-?\d+(?:\.\d+)?)%$/.exec(part)
    if (percent) {
      const value = Math.min(1, Math.max(0, Number(percent[1]) / 100))
      if (index === 0) x = value
      else y = value
    } else if (part === 'left') x = 0
    else if (part === 'right') x = 1
    else if (part === 'top') y = 0
    else if (part === 'bottom') y = 1
  })
  return [x, y]
}

/**
 * Crops a photo exactly like CSS `object-fit: cover` + `object-position` and
 * returns a JPEG data URI sized to the box, ready for an `<img>` in ImageResponse.
 */
export async function coverPhoto(
  image: StaticImageData,
  box: { width: number; height: number; position?: string },
): Promise<string> {
  const input = await readSourceImage(image)
  const meta = await sharp(input).metadata()
  const rotated = (meta.orientation ?? 1) >= 5
  const sourceWidth = (rotated ? meta.height : meta.width) ?? image.width
  const sourceHeight = (rotated ? meta.width : meta.height) ?? image.height

  const scale = Math.max(box.width / sourceWidth, box.height / sourceHeight)
  const width = Math.max(box.width, Math.round(sourceWidth * scale))
  const height = Math.max(box.height, Math.round(sourceHeight * scale))
  const [x, y] = parseObjectPosition(box.position)

  const jpeg = await sharp(input)
    .rotate()
    .resize(width, height, { fit: 'fill' })
    .extract({
      left: Math.round((width - box.width) * x),
      top: Math.round((height - box.height) * y),
      width: box.width,
      height: box.height,
    })
    .jpeg({ quality: 90, mozjpeg: true })
    .toBuffer()
  return `data:image/jpeg;base64,${jpeg.toString('base64')}`
}

/**
 * ImageResponse always encodes PNG, which runs to 1–2 MB for a photograph.
 * Re-encoding as JPEG keeps photographic Open Graph images well under 500 KB
 * (several chat apps skip previews above ~300–600 KB). Export
 * `contentType = 'image/jpeg'` from the route when using this.
 */
export async function toJpegResponse(response: Response, quality = 82): Promise<Response> {
  const png = Buffer.from(await response.arrayBuffer())
  const jpeg = await sharp(png)
    .flatten({ background: '#0B0B0B' })
    .jpeg({ quality, mozjpeg: true, chromaSubsampling: '4:4:4' })
    .toBuffer()
  const headers = new Headers(response.headers)
  headers.set('content-type', 'image/jpeg')
  headers.delete('content-length')
  return new Response(new Uint8Array(jpeg), { status: response.status, headers })
}
