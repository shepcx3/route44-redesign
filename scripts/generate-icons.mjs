#!/usr/bin/env node
/**
 * Generate the favicon and app icons from the traced Route 44 shield.
 *
 *   node scripts/generate-icons.mjs
 *
 * Source of truth: lib/brand/shield.ts. It is a TypeScript module, so this
 * plain .mjs script reads it as text and extracts the path strings.
 *
 * Writes (commit the results; nothing here runs at build time):
 *   app/icon.svg                        favicon: ring + letters carbon, field signal orange
 *   app/apple-icon.png                  180×180, paper shield on carbon, 64% of the height
 *   public/icons/icon-192.png           192×192, same artwork (web manifest)
 *   public/icons/icon-512.png           512×512, same artwork (web manifest, JSON-LD logo)
 *   public/icons/icon-maskable-512.png  512×512, shield at 48% so it stays inside the
 *                                       maskable safe zone (centre circle, 80% diameter)
 *
 * Re-run whenever lib/brand/shield.ts or the brand colours change.
 */
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

const CARBON = '#0B0B0B'
const PAPER = '#F4F3EF'
const SIGNAL = '#FF4D00'

/** Reads `export const NAME = '...'` string constants from lib/brand/shield.ts. */
async function readShield() {
  const source = await readFile(resolve(root, 'lib/brand/shield.ts'), 'utf8')
  const constants = new Map()
  for (const match of source.matchAll(/export const (\w+)\s*=\s*'([^']*)'/g)) {
    constants.set(match[1], match[2])
  }
  const required = ['SHIELD_VIEWBOX', 'SHIELD_PATH', 'SHIELD_OUTER_PATH', 'SHIELD_INNER_PATH', 'SHIELD_LETTERS_PATH']
  for (const name of required) {
    if (!constants.get(name)) throw new Error(`lib/brand/shield.ts: could not find string constant ${name}`)
  }
  const viewBox = constants.get('SHIELD_VIEWBOX').split(/\s+/).map(Number)
  if (viewBox.length !== 4 || viewBox.some((n) => !Number.isFinite(n))) {
    throw new Error(`lib/brand/shield.ts: SHIELD_VIEWBOX is not "minX minY width height"`)
  }
  return {
    viewBox: constants.get('SHIELD_VIEWBOX'),
    width: viewBox[2],
    height: viewBox[3],
    full: constants.get('SHIELD_PATH'),
    outer: constants.get('SHIELD_OUTER_PATH'),
    inner: constants.get('SHIELD_INNER_PATH'),
    letters: constants.get('SHIELD_LETTERS_PATH'),
  }
}

/** Favicon: three stacked layers so the field reads as signal orange at 16px. */
function faviconSvg(shield) {
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${shield.viewBox}">`,
    `<path fill="${CARBON}" fill-rule="evenodd" d="${shield.outer}"/>`,
    `<path fill="${SIGNAL}" fill-rule="evenodd" d="${shield.inner}"/>`,
    `<path fill="${CARBON}" fill-rule="evenodd" d="${shield.letters}"/>`,
    '</svg>',
    '',
  ].join('\n')
}

/** Square app icon: carbon background, paper shield centred at `ratio` of the height. */
function appIconSvg(shield, size, ratio) {
  const height = size * ratio
  const width = height * (shield.width / shield.height)
  const x = (size - width) / 2
  const y = (size - height) / 2
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`,
    `<rect width="${size}" height="${size}" fill="${CARBON}"/>`,
    `<svg x="${x.toFixed(3)}" y="${y.toFixed(3)}" width="${width.toFixed(3)}" height="${height.toFixed(3)}" viewBox="${shield.viewBox}">`,
    `<path fill="${PAPER}" fill-rule="evenodd" d="${shield.full}"/>`,
    '</svg>',
    '</svg>',
  ].join('')
}

async function report(file) {
  const { size } = await stat(file)
  const label = relative(root, file)
  if (file.endsWith('.png')) {
    const meta = await sharp(file).metadata()
    console.log(`${label}  ${meta.width}×${meta.height}  ${(size / 1024).toFixed(1)} KB`)
  } else {
    console.log(`${label}  ${(size / 1024).toFixed(1)} KB`)
  }
}

async function writePng(file, svg, size) {
  await mkdir(dirname(file), { recursive: true })
  await sharp(Buffer.from(svg))
    .resize(size, size)
    .flatten({ background: CARBON })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(file)
  await report(file)
}

const shield = await readShield()

const iconSvgPath = resolve(root, 'app/icon.svg')
await writeFile(iconSvgPath, faviconSvg(shield))
await report(iconSvgPath)

await writePng(resolve(root, 'app/apple-icon.png'), appIconSvg(shield, 180, 0.64), 180)
await writePng(resolve(root, 'public/icons/icon-192.png'), appIconSvg(shield, 192, 0.64), 192)
await writePng(resolve(root, 'public/icons/icon-512.png'), appIconSvg(shield, 512, 0.64), 512)
await writePng(resolve(root, 'public/icons/icon-maskable-512.png'), appIconSvg(shield, 512, 0.48), 512)
