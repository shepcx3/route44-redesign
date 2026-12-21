import { ViewTransition } from 'react'

import { ClientMarquee } from '@/components/home/client-marquee'
import { FeaturedWork } from '@/components/home/featured-work'
import { FinalCta } from '@/components/sections/final-cta'
import { Hero } from '@/components/home/hero'
import { Locations } from '@/components/home/locations'
import { ProductionSequence } from '@/components/home/production-sequence'
import { RentalsShowcase } from '@/components/home/rentals-showcase'
import { ServicesSection } from '@/components/home/services-section'
import { Statement } from '@/components/home/statement'
import { Stats } from '@/components/home/stats'
import { Testimonial } from '@/components/home/testimonial'
import { Intro } from '@/components/layout/intro'
import { buildMetadata } from '@/lib/metadata'

export const metadata = buildMetadata({
  title: 'Route44 — Experiential Production, Fabrication & Print',
  absoluteTitle: true,
  description:
    'Route44 designs, fabricates, transports and installs physical brand experiences for brands and agencies across North America. Experiential production from Toronto, Vancouver and Florida.',
  path: '/',
})

export default function HomePage() {
  return (
    <ViewTransition enter="page-in" exit="page-out" default="none">
      <div>
        <Intro />
        <Hero />
        <ClientMarquee />
        <Statement />
        <FeaturedWork />
        <ServicesSection />
        <ProductionSequence />
        <Stats />
        <RentalsShowcase />
        <Testimonial />
        <Locations />
        <FinalCta />
      </div>
    </ViewTransition>
  )
}
