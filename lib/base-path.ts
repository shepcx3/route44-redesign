/**
 * Where the site is mounted. Empty on Vercel and route44.ca. The GitHub Pages
 * preview lives under /<repository>, set as NEXT_PUBLIC_BASE_PATH by
 * .github/workflows/pages.yml (next.config.ts reads the same variable).
 *
 * next/link, next/image, static imports and the router apply it themselves;
 * use publicPath() for a file in public/ that is referenced by URL.
 */
export const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? '').replace(/\/+$/, '')

/**
 * True in the static GitHub Pages build: plain files and no server, so there
 * is no inquiry API to send through.
 */
export const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === '1'

export function publicPath(path: `/${string}`): string {
  return `${basePath}${path}`
}
