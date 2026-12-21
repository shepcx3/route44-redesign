'use client'

import { ArrowLeft, ArrowRight } from 'lucide-react'
import { useId, useRef, useState, type ReactNode } from 'react'

/**
 * A few photos of one asset in the listing's frame: a native scroll-snap
 * track (swipe, trackpad, arrow keys once focused) plus previous/next
 * buttons. The slides are rendered on the server and passed in.
 */
export function RentalGallery({ label, slides }: { label: string; slides: readonly ReactNode[] }) {
  const trackId = useId()
  const trackRef = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const [current, setCurrent] = useState(0)
  const last = slides.length - 1

  const onScroll = () => {
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      const track = trackRef.current
      if (!track || track.clientWidth === 0) return
      setCurrent(Math.min(last, Math.max(0, Math.round(track.scrollLeft / track.clientWidth))))
    })
  }

  const go = (index: number) => {
    const track = trackRef.current
    if (!track) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollTo({
      left: Math.min(last, Math.max(0, index)) * track.clientWidth,
      behavior: reduce ? 'instant' : 'smooth',
    })
  }

  return (
    <div className="relative">
      <div
        id={trackId}
        ref={trackRef}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${label}, ${slides.length} photos`}
        tabIndex={0}
        onScroll={onScroll}
        className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain outline-offset-[-3px]"
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}`}
            className="w-full shrink-0 snap-start snap-always"
          >
            {slide}
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3">
        <p aria-hidden="true" className="font-micro tabular bg-carbon/85 px-2 py-1 text-paper">
          {String(current + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
        </p>
        <div className="pointer-events-auto flex gap-px">
          <GalleryButton
            label="Previous photo"
            controls={trackId}
            disabled={current === 0}
            onClick={() => go(current - 1)}
          >
            <ArrowLeft className="size-5" strokeWidth={1.5} />
          </GalleryButton>
          <GalleryButton
            label="Next photo"
            controls={trackId}
            disabled={current === last}
            onClick={() => go(current + 1)}
          >
            <ArrowRight className="size-5" strokeWidth={1.5} />
          </GalleryButton>
        </div>
      </div>
    </div>
  )
}

function GalleryButton({
  label,
  controls,
  disabled,
  onClick,
  children,
}: {
  label: string
  controls: string
  disabled: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    // aria-disabled rather than disabled: the button keeps focus when the track reaches its end.
    <button
      type="button"
      aria-label={label}
      aria-controls={controls}
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      className="grid size-11 place-items-center bg-carbon text-paper transition-colors duration-300 not-aria-disabled:hocus:bg-signal not-aria-disabled:hocus:text-carbon aria-disabled:cursor-default aria-disabled:text-paper/40"
    >
      {children}
    </button>
  )
}
