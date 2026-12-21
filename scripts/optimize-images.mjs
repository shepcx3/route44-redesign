#!/usr/bin/env node
/**
 * Prepare source photography for the site.
 *
 *   node scripts/optimize-images.mjs <input> <output> [--max 2400] [--quality 84]
 *   node scripts/optimize-images.mjs --map <mapping.json>
 *
 * - Photos are auto-rotated (EXIF), resized so the long edge is ≤ --max,
 *   stripped of metadata and saved as progressive mozjpeg.
 * - Files whose output ends in .png are treated as logos: transparent
 *   borders are trimmed and the result is resized to --height (default 160).
 *
 * next/image then serves AVIF/WebP at the right size for every device, so the
 * committed source only needs to be a clean, reasonably sized master.
 *
 * mapping.json: [{ "src": "path/in.jpg", "out": "assets/work/x/01.jpg", "max": 2400 }]
 */
import { mkdir, readFile, stat } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import sharp from 'sharp'

const args = process.argv.slice(2)
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i === -1 ? fallback : args[i + 1]
}

async function processOne({ src, out, max = 2400, quality = 84, height = 160 }) {
  await mkdir(dirname(resolve(out)), { recursive: true })
  if (out.endsWith('.png')) {
    await sharp(src)
      .trim({ threshold: 1 })
      .resize({ height: Number(height), withoutEnlargement: true })
      .png({ compressionLevel: 9, palette: false })
      .toFile(out)
  } else {
    await sharp(src)
      .rotate()
      .flatten({ background: '#0b0b0b' })
      .resize({ width: Number(max), height: Number(max), fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: Number(quality), progressive: true, mozjpeg: true })
      .toFile(out)
  }
  const { size } = await stat(out)
  const meta = await sharp(out).metadata()
  console.log(`${out}  ${meta.width}×${meta.height}  ${(size / 1024).toFixed(0)} KB`)
}

const mapPath = flag('map')
if (mapPath) {
  const jobs = JSON.parse(await readFile(mapPath, 'utf8'))
  for (const job of jobs) await processOne(job)
} else if (args.length >= 2 && !args[0].startsWith('--')) {
  await processOne({
    src: args[0],
    out: args[1],
    max: flag('max', 2400),
    quality: flag('quality', 84),
    height: flag('height', 160),
  })
} else {
  console.error('Usage: node scripts/optimize-images.mjs <input> <output> [--max 2400] [--quality 84] | --map mapping.json')
  process.exit(1)
}
