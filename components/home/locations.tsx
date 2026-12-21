import type { CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'

import { LocationsController } from '@/components/home/locations-controller'
import {
  MAP_BORDERS,
  MAP_GRATICULE,
  MAP_LAND_SRC,
  MAP_MARKERS,
  MAP_PARALLEL_44,
  MAP_VIEWBOX,
} from '@/components/home/map/north-america.generated'
import { CropMarks } from '@/components/ui/crop-marks'
import { RevealLines } from '@/components/ui/reveal-lines'
import { SectionLabel } from '@/components/ui/section-label'
import { formatCoordinates, locations } from '@/content/locations'
import { publicPath } from '@/lib/base-path'

const { width: W, height: H } = MAP_VIEWBOX
const hq = MAP_MARKERS.toronto

/** Dashed "routes" from HQ to the other two bases (quadratic curves). */
const ROUTES = [
  `M${hq.x},${hq.y} Q${(hq.x + MAP_MARKERS.vancouver.x) / 2},${Math.min(hq.y, MAP_MARKERS.vancouver.y) - 150} ${MAP_MARKERS.vancouver.x},${MAP_MARKERS.vancouver.y}`,
  `M${hq.x},${hq.y} Q${Math.max(hq.x, MAP_MARKERS.florida.x) + 120},${(hq.y + MAP_MARKERS.florida.y) / 2} ${MAP_MARKERS.florida.x},${MAP_MARKERS.florida.y}`,
]

function isMarkerKey(slug: string): slug is keyof typeof MAP_MARKERS {
  return slug in MAP_MARKERS
}

/** L — Where Route44 works from, on an accurate projected map. */
export function Locations() {
  return (
    <section
      id="locations"
      data-theme="dark"
      aria-labelledby="locations-title"
      className="section-y relative overflow-hidden bg-carbon text-paper"
    >
      <LocationsController targetId="locations" />
      <div className="shell">
        <div className="grid-12 items-end gap-y-8">
          <div className="col-span-12 lg:col-span-7">
            <SectionLabel index="08">Locations</SectionLabel>
            <RevealLines
              id="locations-title"
              className="display mt-6 text-[clamp(3.25rem,9vw,10rem)] leading-[0.84]"
              lines={['Three bases,', <>one route<span className="text-signal">.</span></>]}
            />
          </div>
          <p data-reveal="up" className="col-span-12 text-paper/75 lg:col-span-4 lg:col-start-9">
            Route44 HQ sits on the 44th parallel in Bradford, Ontario. Route44 West works from North Vancouver, and
            Route44 Florida from Pompano Beach.
          </p>
        </div>

        <div className="grid-12 mt-[clamp(3rem,6vw,5rem)] gap-y-10">
          <figure className="col-span-12 lg:col-span-8">
            <div className="r44-map-frame relative bg-carbon ring-1 ring-paper/10 ring-inset">
              <div className="r44-map-canvas">
                <svg
                  viewBox={`0 0 ${W} ${H}`}
                  className="absolute inset-0 h-full w-full"
                  role="img"
                  aria-labelledby="locations-map-title"
                >
                  <title id="locations-map-title">
                    Map of North America marking Route44 HQ in Bradford, Ontario, Route44 West in North Vancouver,
                    British Columbia, and Route44 Florida in Pompano Beach, Florida.
                  </title>
                  <path d={MAP_GRATICULE} className="r44-map-graticule" />
                  {/* Land is a static file: ~30 KB not inlined in every homepage response. */}
                  <image href={publicPath(MAP_LAND_SRC)} x="0" y="0" width={W} height={H} preserveAspectRatio="none" />
                  <path d={MAP_BORDERS} className="r44-map-border" />
                  <path d={MAP_PARALLEL_44} className="r44-map-parallel" />
                  {ROUTES.map((d) => (
                    <path key={d} d={d} className="r44-map-route" />
                  ))}
                </svg>
                {locations.map((location, index) => {
                  if (!isMarkerKey(location.slug)) return null
                  const point = MAP_MARKERS[location.slug]
                  return (
                    <a
                      key={location.slug}
                      href={`#location-${location.slug}`}
                      data-marker
                      data-location={location.slug}
                      data-current={index === 0 ? '' : undefined}
                      className="r44-marker"
                      style={{ left: `${(point.x / W) * 100}%`, top: `${(point.y / H) * 100}%` } as CSSProperties}
                    >
                      <span aria-hidden="true" className="r44-marker-dot" />
                      <span className="r44-marker-label">
                        <span className="tabular">{String(index + 1).padStart(2, '0')}</span>
                        <span className="r44-marker-name">{location.name}</span>
                      </span>
                      <span className="sr-only">
                        — {location.city}, {location.province}. Show address.
                      </span>
                    </a>
                  )
                })}
              </div>
              <CropMarks className="text-paper/50" inset="0.75rem" />
              <span aria-hidden="true" className="font-micro absolute bottom-4 left-5 text-steel md:top-4 md:bottom-auto">
                Fig. 08 — North America
              </span>
              <span aria-hidden="true" className="font-micro absolute right-5 bottom-4 hidden text-steel sm:block">
                <span className="text-signal">- - -</span> 44°N
              </span>
            </div>
            <figcaption className="font-micro mt-3 text-steel">
              Lambert conformal conic projection · Natural Earth boundaries · markers for Vancouver and Pompano Beach
              are placed at city level
            </figcaption>
          </figure>

          <ul className="col-span-12 grid gap-px self-start bg-paper/10 sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
            {locations.map((location, index) => (
              <li key={location.slug} className="bg-carbon">
                <article
                  id={`location-${location.slug}`}
                  tabIndex={-1}
                  data-location={location.slug}
                  data-current={index === 0 ? '' : undefined}
                  aria-labelledby={`location-${location.slug}-name`}
                  className="r44-loc relative h-full p-6 outline-none"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-label tabular text-signal">{String(index + 1).padStart(2, '0')}</span>
                    <span className="font-micro text-right text-steel">
                      {location.coordinates.precision === 'address'
                        ? formatCoordinates(location.coordinates.lat, location.coordinates.lng)
                        : location.region}
                    </span>
                  </div>
                  <h3 id={`location-${location.slug}-name`} className="display mt-4 text-[2rem] leading-none">
                    {location.name}
                  </h3>
                  <p className="font-label mt-2 text-steel">{location.role}</p>
                  <address className="mt-4 text-paper/85 not-italic">
                    {location.street}
                    <br />
                    {location.city}, {location.province} {location.postalCode}
                  </address>
                  {location.phone ? (
                    <a
                      href={location.phone.href}
                      className="mt-2 inline-flex min-h-11 items-center text-paper/85 underline decoration-paper/25 underline-offset-4 hocus:decoration-signal"
                    >
                      {location.phone.label}
                    </a>
                  ) : null}
                  <a
                    href={location.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label mt-4 flex min-h-11 items-center gap-2 text-paper transition-colors hocus:text-signal"
                  >
                    Open in Google Maps
                    <ArrowUpRight className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </article>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
