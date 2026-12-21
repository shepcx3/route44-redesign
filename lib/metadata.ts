import type { Metadata } from 'next'
import { absoluteUrl, site } from './site'

type BuildMetadataInput = {
  /** Page title without the brand suffix. */
  title: string
  description: string
  /** Route path, e.g. "/work/some-project". */
  path: string
  /** Optional absolute or root-relative OG image (route-level opengraph-image files take precedence). */
  image?: { url: string; width: number; height: number; alt: string }
  /** Use the title verbatim (no " — Route44" suffix). */
  absoluteTitle?: boolean
  noIndex?: boolean
}

export function buildMetadata({
  title,
  description,
  path,
  image,
  absoluteTitle,
  noIndex,
}: BuildMetadataInput): Metadata {
  const url = absoluteUrl(path)
  const index = site.indexable && !noIndex
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      siteName: site.legalName,
      locale: site.locale,
      title: absoluteTitle ? title : `${title} — ${site.name}`,
      description,
      ...(image ? { images: [{ ...image, url: absoluteUrl(image.url) }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: absoluteTitle ? title : `${title} — ${site.name}`,
      description,
      ...(image ? { images: [absoluteUrl(image.url)] } : {}),
    },
    robots: index
      ? { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large' } }
      : { index: false, follow: false, nocache: true },
  }
}
