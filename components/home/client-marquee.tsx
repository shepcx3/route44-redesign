import Image from 'next/image'

import { MarqueeToggle } from '@/components/home/marquee-toggle'
import { clients } from '@/content/clients'

/** Optical sizing: equal visual area for every logo, whatever its aspect ratio. */
function logoSize(width: number, height: number) {
  const ratio = width / height
  const area = 3600
  const h = Math.min(48, Math.max(17, Math.sqrt(area / ratio)))
  return { width: Math.round(h * ratio), height: Math.round(h) }
}

export function ClientMarquee() {
  const doubled = [...clients, ...clients]
  return (
    <section
      id="clients"
      data-theme="dark"
      aria-labelledby="clients-title"
      className="r44-marquee relative border-t border-paper/12 bg-carbon pt-10 pb-14 md:pt-12 md:pb-20"
    >
      <div className="shell flex items-center justify-between gap-6">
        <h2 id="clients-title" className="font-label text-steel">
          Brands we’ve built for
        </h2>
        <MarqueeToggle targetId="clients" />
      </div>
      <div className="mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)] md:mt-14">
        <ul className="r44-marquee-track flex w-max items-center">
          {doubled.map((client, index) => {
            const size = logoSize(client.logo.width, client.logo.height)
            const duplicate = index >= clients.length
            return (
              <li
                key={`${client.name}-${index}`}
                aria-hidden={duplicate ? true : undefined}
                className="shrink-0 px-[clamp(1.75rem,3.4vw,3.75rem)]"
              >
                <Image
                  src={client.logo}
                  alt={duplicate ? '' : client.name}
                  width={size.width}
                  height={size.height}
                  className="opacity-75 transition-opacity duration-300 hover:opacity-100"
                  style={{ width: size.width, height: size.height }}
                />
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
