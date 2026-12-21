#!/usr/bin/env node
/**
 * Generate the North America map geometry for the home-page locations map.
 *
 *   node scripts/generate-map.mjs        (or: npm run map:generate)
 *
 * Writes components/home/map/north-america.generated.ts: SVG path strings in a
 * 1600×1000 viewBox and the projected positions of Route44's three locations.
 * The land fill (~30 KB) goes to public/map/north-america-land.svg instead: a
 * static, cacheable file, so it isn't inlined twice (HTML + RSC payload) in
 * every homepage response. The output is committed. To change it, edit the
 * constants below and re-run.
 *
 * Pipeline
 *   1. Natural Earth 1:50m countries (world-atlas TopoJSON, public domain).
 *      1:110m was also tried. Its paths total only ~10 KB, but they look visibly
 *      low-poly at 1100–1400 px wide: Vancouver Island, Nova Scotia/PEI and the
 *      Florida Keys turn into blobs. Simplified 1:50m is ~35 KB.
 *   2. Lambert conformal conic with the ESRI:102009 "North America LCC" standard
 *      parallels (20°N/60°N) and central meridian (96°W). Linear scale stays within
 *      0.94–1.10 of true across the frame: 1.00 on 20°N and 60°N, 0.94 at 40–44°N,
 *      and 1.10 at the 69°N top edge. So Canada is not inflated.
 *   3. Visvalingam simplification of the topology's arcs. Effective areas are
 *      measured in projected viewBox units, so the threshold maps to screen
 *      pixels. Land and borders still share the same simplified arcs, so the
 *      borders keep meeting the coast. Islands below MIN_ISLAND_AREA are dropped.
 *   4. d3.geoPath(projection).digits(1), clipped to the viewBox via
 *      projection.clipExtent. The result is then re-encoded as relative path
 *      commands, working in integer tenths so no rounding drifts. That makes it
 *      ~35% smaller. Only duplicate and near-collinear vertices are dropped
 *      (≤0.05 units off the line, or ≤0.25 for the graticule).
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { geoConicConformal, geoGraticule10, geoPath } from 'd3-geo'
import { feature, merge, mesh } from 'topojson-client'

const require = createRequire(import.meta.url)
const ROOT = fileURLToPath(new URL('..', import.meta.url))
const OUT = fileURLToPath(new URL('../components/home/map/north-america.generated.ts', import.meta.url))
const LAND_OUT = fileURLToPath(new URL('../public/map/north-america-land.svg', import.meta.url))
/** Land tone on the dark map (between carbon #0b0b0b and graphite #1c1c1c). */
const LAND_FILL = '#1d1d1d'

const DATASET = 'countries-50m.json'
const VIEWBOX = { width: 1600, height: 1000 }

/** Lambert conformal conic, ESRI:102009 (North America LCC) parallels and central meridian. */
const PROJECTION = {
  parallels: [20, 60],
  centralMeridian: -96,
  /** Geographic [lng, lat] placed at the centre of the viewBox. */
  frameCenter: [-97, 45],
  /**
   * d3 scale. At 1180 the frame runs from Anchorage to past Newfoundland, and from
   * the Arctic islands' southern edge (~69°N at the top centre) to south of Cuba.
   * Hudson Bay and Cuba stay whole and the markers keep ≥150 units of margin.
   */
  scale: 1180,
}

/** Visvalingam effective-area threshold in viewBox units² (1 unit ≈ 0.7–0.9 CSS px on desktop). */
const SIMPLIFY_MIN_AREA = 1.5
/** Polygons (islands) smaller than this many viewBox units² are dropped. */
const MIN_ISLAND_AREA = 4
/** Decimal places kept in path coordinates and marker positions. */
const DIGITS = 1
/** Max deviation (viewBox units) when dropping collinear vertices. The graticule tolerates more. */
const COLLINEAR_TOLERANCE = 0.05
const GRATICULE_COLLINEAR_TOLERANCE = 0.25

/** ISO 3166-1 numeric ids (as used by world-atlas). Only borders between these are drawn. */
const CORE_COUNTRIES = new Map([
  ['124', 'Canada'],
  ['840', 'United States'],
  ['484', 'Mexico'],
])

const LOCATIONS = {
  toronto: { name: 'Bradford, ON (HQ)', lng: -79.6234139, lat: 44.0438571 },
  vancouver: { name: 'North Vancouver, BC', lng: -123.0, lat: 49.31 },
  florida: { name: 'Pompano Beach, FL', lng: -80.17, lat: 26.21 },
}

/** Route44's HQ sits on this parallel; it gets its own highlight path. */
const HIGHLIGHT_PARALLEL = 44
/** Markers must stay at least this far (viewBox units) inside every edge. */
const MARKER_MARGIN = 100

// ─── Projection ──────────────────────────────────────────────────────────────

function makeProjection({ clip }) {
  const { parallels, centralMeridian, frameCenter, scale } = PROJECTION
  const projection = geoConicConformal()
    .parallels(parallels)
    .rotate([-centralMeridian, 0])
    // d3's centre is in rotated coordinates, i.e. relative to the central meridian.
    .center([frameCenter[0] - centralMeridian, frameCenter[1]])
    .scale(scale)
    .translate([VIEWBOX.width / 2, VIEWBOX.height / 2])
  return clip
    ? projection.clipExtent([
        [0, 0],
        [VIEWBOX.width, VIEWBOX.height],
      ])
    : projection
}

// ─── Topology simplification ─────────────────────────────────────────────────

/** Decode a quantized, delta-encoded topology's arcs to absolute [lng, lat] positions. */
function decodeArcs({ arcs, transform }) {
  if (!transform) return arcs
  const {
    scale: [kx, ky],
    translate: [dx, dy],
  } = transform
  return arcs.map((arc) => {
    let x = 0
    let y = 0
    return arc.map(([qx, qy]) => {
      x += qx
      y += qy
      return [x * kx + dx, y * ky + dy]
    })
  })
}

class MinHeap {
  #items = []

  get size() {
    return this.#items.length
  }

  push(item) {
    const items = this.#items
    items.push(item)
    let i = items.length - 1
    while (i > 0) {
      const parent = (i - 1) >> 1
      if (items[parent].area <= items[i].area) break
      ;[items[parent], items[i]] = [items[i], items[parent]]
      i = parent
    }
  }

  pop() {
    const items = this.#items
    const top = items[0]
    const last = items.pop()
    if (items.length) {
      items[0] = last
      let i = 0
      for (;;) {
        const left = 2 * i + 1
        const right = left + 1
        let min = i
        if (left < items.length && items[left].area < items[min].area) min = left
        if (right < items.length && items[right].area < items[min].area) min = right
        if (min === i) break
        ;[items[min], items[i]] = [items[i], items[min]]
        i = min
      }
    }
    return top
  }
}

/**
 * Visvalingam–Whyatt effective area of every vertex of a polyline (endpoints are
 * Infinity). Areas are made monotonic, so filtering by a threshold is equivalent
 * to removing vertices smallest-first. Unprojectable vertices are always kept.
 */
function effectiveAreas(points) {
  const n = points.length
  const areas = new Float64Array(n).fill(Infinity)
  if (n < 3) return areas
  const prev = Int32Array.from({ length: n }, (_, i) => i - 1)
  const next = Int32Array.from({ length: n }, (_, i) => i + 1)
  const version = new Int32Array(n)
  const heap = new MinHeap()
  const triangle = (i) => {
    const a = points[prev[i]]
    const b = points[i]
    const c = points[next[i]]
    if (!a || !b || !c) return Infinity
    return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2
  }
  for (let i = 1; i < n - 1; i++) heap.push({ area: triangle(i), index: i, version: 0 })
  let floor = 0
  while (heap.size) {
    const { area, index, version: v } = heap.pop()
    if (v !== version[index]) continue // superseded by a recomputed area
    floor = Math.max(floor, area)
    areas[index] = floor
    const p = prev[index]
    const q = next[index]
    next[p] = q
    prev[q] = p
    for (const j of [p, q]) {
      if (j > 0 && j < n - 1) heap.push({ area: triangle(j), index: j, version: ++version[j] })
    }
  }
  return areas
}

/** Return an unquantized copy of the topology keeping only arc vertices with effective area ≥ minArea. */
function simplifyTopology(topology, project, minArea) {
  let before = 0
  let after = 0
  const arcs = decodeArcs(topology).map((arc) => {
    const areas = effectiveAreas(arc.map(project))
    const kept = arc.filter((_, i) => areas[i] >= minArea)
    before += arc.length
    after += kept.length
    return kept
  })
  return { topology: { type: 'Topology', objects: topology.objects, arcs }, before, after }
}

// ─── Path encoding ───────────────────────────────────────────────────────────

const UNIT = 10 ** DIGITS
const formatUnits = (units) => String(units / UNIT)

function distanceToSegment([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax
  const dy = by - ay
  const lengthSquared = dx * dx + dy * dy
  const t = lengthSquared ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lengthSquared)) : 0
  return Math.hypot(px - ax - t * dx, py - ay - t * dy)
}

/**
 * Drop (near-)collinear vertices: a vertex goes only if it, and every vertex already
 * dropped since the last kept one, is within `tolerance` (integer units) of the new segment.
 */
function dropCollinear(points, tolerance) {
  if (points.length < 3 || tolerance <= 0) return points
  const kept = [points[0]]
  let skipped = []
  for (let i = 1; i < points.length - 1; i++) {
    const start = kept[kept.length - 1]
    const end = points[i + 1]
    const candidates = [...skipped, points[i]]
    if (candidates.every((point) => distanceToSegment(point, start, end) <= tolerance)) {
      skipped = candidates
    } else {
      kept.push(points[i])
      skipped = []
    }
  }
  kept.push(points[points.length - 1])
  return kept
}

/**
 * Re-encode an absolute M/L/Z path, as produced by geoPath().digits(DIGITS), using
 * relative commands: `M x,y l dx,dy …z m dx,dy …`. Works in integer units, so
 * every vertex lands exactly where d3 put it.
 */
function compactPath(d, { tolerance = COLLINEAR_TOLERANCE } = {}) {
  if (!d) return ''
  if (!/^(?:[ML]-?[\d.]+,-?[\d.]+|Z)+$/.test(d)) throw new Error('Unexpected geoPath output format')
  const subpaths = []
  for (const [, command, args] of d.matchAll(/([MLZ])([^MLZ]*)/g)) {
    if (command === 'Z') {
      subpaths[subpaths.length - 1].closed = true
      continue
    }
    const point = args.split(',').map((value) => Math.round(Number(value) * UNIT))
    if (command === 'M') subpaths.push({ points: [point], closed: false })
    else subpaths[subpaths.length - 1].points.push(point)
  }

  let out = ''
  let current = null
  for (const { points: raw, closed } of subpaths) {
    let points = raw.filter((p, i) => i === 0 || p[0] !== raw[i - 1][0] || p[1] !== raw[i - 1][1])
    const [first] = points
    const last = points[points.length - 1]
    if (closed && points.length > 1 && last[0] === first[0] && last[1] === first[1]) points.pop()
    points = dropCollinear(points, tolerance * UNIT)
    if (points.length < (closed ? 3 : 2)) continue

    const numbers = []
    if (current === null) {
      out += `M${formatUnits(points[0][0])},${formatUnits(points[0][1])}l`
    } else {
      out += 'm'
      numbers.push(points[0][0] - current[0], points[0][1] - current[1])
    }
    for (let i = 1; i < points.length; i++) {
      numbers.push(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1])
    }
    // A minus sign doubles as the separator, so commas are only needed before positive numbers.
    out += numbers.map((n, i) => (i === 0 || n < 0 ? '' : ',') + formatUnits(n)).join('')
    if (closed) out += 'z'
    current = closed ? points[0] : points[points.length - 1]
  }
  return out
}

/** Decode a compactPath() string back to absolute vertices (integer units), for self-checks. */
function decodeCompactPath(d) {
  const tokens = d.match(/[MmlzZ]|-?\d*\.?\d+/g) ?? []
  const vertices = []
  let command = null
  let x = 0
  let y = 0
  let startX = 0
  let startY = 0
  for (let i = 0; i < tokens.length; ) {
    const token = tokens[i]
    if (/^[MmlzZ]$/.test(token)) {
      command = token
      i++
      if (token === 'z' || token === 'Z') {
        x = startX
        y = startY
      }
      continue
    }
    const dx = Math.round(Number(tokens[i]) * UNIT)
    const dy = Math.round(Number(tokens[i + 1]) * UNIT)
    i += 2
    if (command === 'M') {
      x = dx
      y = dy
    } else {
      x += dx
      y += dy
    }
    if (command === 'M' || command === 'm') {
      startX = x
      startY = y
      command = 'l'
    }
    vertices.push([x, y])
  }
  return vertices
}

// ─── Build ───────────────────────────────────────────────────────────────────

const round = (value) => Math.round(value * UNIT) / UNIT
const formatKB = (bytes) => `${(bytes / 1024).toFixed(1)} KB`
const formatLngLat = ([lng, lat]) =>
  `${Math.abs(lng).toFixed(1)}°${lng < 0 ? 'W' : 'E'} ${Math.abs(lat).toFixed(1)}°${lat < 0 ? 'S' : 'N'}`

const projection = makeProjection({ clip: true })
const unclipped = makeProjection({ clip: false })
const project = (position) => {
  const xy = unclipped(position)
  return xy && Number.isFinite(xy[0]) && Number.isFinite(xy[1]) ? xy : null
}

const source = JSON.parse(readFileSync(require.resolve(`world-atlas/${DATASET}`), 'utf8'))
const { topology, before, after } = simplifyTopology(source, project, SIMPLIFY_MIN_AREA)
const countries = topology.objects.countries.geometries

// Land: every polygon that shows inside the frame and isn't a speck. Neighbours such
// as Greenland, Cuba or the Bahamas are kept so the coastlines read correctly.
const clippedPath = geoPath(projection)
const unclippedPath = geoPath(unclipped)
const polygonsOf = (geometry) =>
  geometry.type === 'Polygon' ? [geometry.arcs] : geometry.type === 'MultiPolygon' ? geometry.arcs : []
const landParts = []
const contextCountries = []
for (const country of countries) {
  const polygons = polygonsOf(country).filter((arcs) => {
    const polygon = feature(topology, { type: 'Polygon', arcs })
    return clippedPath.area(polygon) > 0 && unclippedPath.area(polygon) >= MIN_ISLAND_AREA
  })
  if (!polygons.length) continue
  landParts.push({ type: 'MultiPolygon', arcs: polygons })
  if (!CORE_COUNTRIES.has(country.id)) contextCountries.push(country.properties.name)
}
const coreCountries = countries.filter((country) => CORE_COUNTRIES.has(country.id))
if (coreCountries.length !== CORE_COUNTRIES.size) throw new Error(`Missing core countries in ${DATASET}`)
contextCountries.sort((a, b) => a.localeCompare(b))

const land = merge(topology, landParts)
// Arcs shared by two different core countries: Canada–US (incl. Alaska) and US–Mexico.
const borders = mesh(topology, { type: 'GeometryCollection', geometries: coreCountries }, (a, b) => a !== b)
// Parallels aren't great circles, so sample densely (d3 interpolates great-circle arcs between points).
const parallel = {
  type: 'LineString',
  coordinates: Array.from({ length: 721 }, (_, i) => [-180 + i / 2, HIGHLIGHT_PARALLEL]),
}

const path = geoPath(projection).digits(DIGITS)
const paths = {
  MAP_LAND: compactPath(path(land)),
  MAP_BORDERS: compactPath(path(borders)),
  MAP_GRATICULE: compactPath(path(geoGraticule10()), { tolerance: GRATICULE_COLLINEAR_TOLERANCE }),
  MAP_PARALLEL_44: compactPath(path(parallel)),
}

const markers = Object.fromEntries(
  Object.entries(LOCATIONS).map(([key, { lng, lat }]) => {
    const [x, y] = projection([lng, lat])
    return [key, { x: round(x), y: round(y) }]
  }),
)

// ─── Self-checks ─────────────────────────────────────────────────────────────

for (const [name, d] of Object.entries(paths)) {
  if (!d) throw new Error(`${name} is empty: is the frame pointing at North America?`)
  for (const [x, y] of decodeCompactPath(d)) {
    if (x < 0 || y < 0 || x > VIEWBOX.width * UNIT || y > VIEWBOX.height * UNIT) {
      throw new Error(`${name} has an off-canvas vertex at ${x / UNIT},${y / UNIT}`)
    }
  }
}
for (const [key, { x, y }] of Object.entries(markers)) {
  const inset = Math.min(x, y, VIEWBOX.width - x, VIEWBOX.height - y)
  if (inset < MARKER_MARGIN) throw new Error(`Marker "${key}" is only ${inset} units from the frame edge`)
}
// The HQ should sit on the highlighted parallel (well within a marker radius).
const hq = LOCATIONS.toronto
const [onParallelX, onParallelY] = projection([hq.lng, HIGHLIGHT_PARALLEL])
const [hqX, hqY] = projection([hq.lng, hq.lat])
// Same longitude, so this runs along the meridian: the perpendicular distance to the parallel.
const hqOffset = Math.hypot(hqX - onParallelX, hqY - onParallelY)
if (hqOffset > 4) console.warn(`warning: the HQ marker is ${hqOffset.toFixed(1)} units off the ${HIGHLIGHT_PARALLEL}°N line`)

// ─── Write ───────────────────────────────────────────────────────────────────

const atlasVersion = JSON.parse(readFileSync(require.resolve('world-atlas/package.json'), 'utf8')).version
const { parallels, centralMeridian, frameCenter, scale } = PROJECTION
const { width, height } = VIEWBOX
const coreNames = [...CORE_COUNTRIES.values()]
const corners = [
  ['NW', [0, 0]],
  ['NE', [width, 0]],
  ['SW', [0, height]],
  ['SE', [width, height]],
].map(([label, xy]) => `${label} ${formatLngLat(projection.invert(xy))}`)
const wrap = (words, indent, max = 96) =>
  words
    .reduce((lines, word) => {
      const line = lines[lines.length - 1]
      if (line && `${line} ${word}`.length <= max - indent.length) lines[lines.length - 1] = `${line} ${word}`
      else lines.push(word)
      return lines
    }, [])
    .map((line) => `${indent}${line}`)
    .join('\n')

const header = `/**
 * North America map geometry for the home-page locations map.
 *
 * GENERATED by scripts/generate-map.mjs (\`npm run map:generate\`). Do not edit by hand:
 * change the script and re-run it.
 *
 * Data: Natural Earth 1:${DATASET.match(/(\d+)m/)[1]}m Admin 0 – Countries (public domain, naturalearthdata.com),
 *   via world-atlas@${atlasVersion} (${DATASET}).
 * Projection: Lambert conformal conic, d3.geoConicConformal() with ESRI:102009 parameters
 *   (North America LCC): .parallels([${parallels.join(', ')}]) .rotate([${-centralMeridian}, 0]) (central meridian ${formatLngLat([centralMeridian, 0]).split(' ')[0]})
 *   .center([${frameCenter[0] - centralMeridian}, ${frameCenter[1]}]) (frame centre ${formatLngLat(frameCenter)}) .scale(${scale}) .translate([${width / 2}, ${height / 2}])
 *   .clipExtent([[0, 0], [${width}, ${height}]])
 * Frame corners: ${corners.join(', ')}.
 * Simplification: Visvalingam on the topology arcs, effective area ≥ ${SIMPLIFY_MIN_AREA} viewBox units²;
 *   islands < ${MIN_ISLAND_AREA} units² dropped.
 * Paths: viewBox units rounded to ${1 / UNIT}, relative commands; every vertex lies inside the viewBox.
 * Land: ${coreNames.join(', ')}, plus other land inside the frame for context (no borders):
${wrap(`${contextCountries.join(', ')}${contextCountries.at(-1)?.endsWith('.') ? '' : '.'}`.split(' '), ' *   ')}
 * Borders: only land borders shared by two of ${coreNames.join(', ')}.
 */`

const markerLines = Object.entries(markers).map(([key, { x, y }]) => {
  const { name, lng, lat } = LOCATIONS[key]
  const position = `${Math.abs(lat)}°${lat < 0 ? 'S' : 'N'}, ${Math.abs(lng)}°${lng < 0 ? 'W' : 'E'}`
  return `  ${key}: { x: ${x}, y: ${y} }, // ${name}: ${position}`
})

const moduleSource = `${header}

export const MAP_VIEWBOX = { width: ${width}, height: ${height} } as const

/**
 * All land in the frame, merged into one filled path, as a static SVG in the same
 * ${VIEWBOX.width}×${VIEWBOX.height} viewBox. Place it with <image width="${VIEWBOX.width}" height="${VIEWBOX.height}">.
 */
export const MAP_LAND_SRC = '/map/${'north-america-land.svg'}'

/** Land borders Canada–US and US–Mexico (stroke only). */
export const MAP_BORDERS: string =
  '${paths.MAP_BORDERS}'

/** 10° graticule clipped to the frame (stroke only). */
export const MAP_GRATICULE: string =
  '${paths.MAP_GRATICULE}'

/** The ${HIGHLIGHT_PARALLEL}°N parallel across the frame; Route44's HQ sits on it (stroke only). */
export const MAP_PARALLEL_44: string =
  '${paths.MAP_PARALLEL_44}'

/** Projected locations in viewBox units (for HTML overlays: left = x / width, top = y / height). */
export const MAP_MARKERS = {
${markerLines.join('\n')}
} as const
`

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, moduleSource)
// Land cut by the frame is closed along the viewBox edges: fill it, never stroke it.
const landSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEWBOX.width} ${VIEWBOX.height}"><path fill="${LAND_FILL}" d="${paths.MAP_LAND}"/></svg>\n`
mkdirSync(dirname(LAND_OUT), { recursive: true })
writeFileSync(LAND_OUT, landSvg)

const size = Buffer.byteLength(moduleSource)
const pad = (label) => label.padEnd(18)
console.log(`${DATASET}: ${before} → ${after} arc vertices (Visvalingam ≥ ${SIMPLIFY_MIN_AREA} units²)`)
for (const [name, d] of Object.entries(paths)) console.log(`  ${pad(name)}${formatKB(d.length)}`)
console.log(`  ${pad('context land')}${contextCountries.join(', ')}`)
for (const [key, { x, y }] of Object.entries(markers)) console.log(`  ${pad(`marker ${key}`)}${x}, ${y}`)
console.log(`  ${pad(`HQ ↔ ${HIGHLIGHT_PARALLEL}°N`)}${hqOffset.toFixed(2)} units`)
console.log(`wrote ${relative(ROOT, OUT)} (${formatKB(size)})`)
console.log(`wrote ${relative(ROOT, LAND_OUT)} (${formatKB(Buffer.byteLength(landSvg))})`)
if (size > 45 * 1024) console.warn('warning: output exceeds the 45 KB budget')
