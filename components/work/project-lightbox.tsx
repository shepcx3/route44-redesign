'use client'

import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import Image, { type StaticImageData } from 'next/image'
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'

import { getLenis } from '@/components/motion/smooth-scroll'
import { RenderTag } from '@/components/ui/media-frame'
import { cn } from '@/lib/cn'

/** What the lightbox needs per figure (serialisable: passed from the server page). */
export interface LightboxFigure {
  number: string
  src: StaticImageData
  alt: string
  render: boolean
}

const SWIPE_DISTANCE = 56

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

function lockScroll() {
  getLenis()?.stop()
  document.documentElement.style.overflow = 'hidden'
}

function unlockScroll() {
  getLenis()?.start()
  document.documentElement.style.overflow = ''
}

/**
 * Full-screen figure viewer for a case study, on a native modal <dialog>.
 *
 * Any element inside `children` with `data-lightbox-index` opens it (one
 * delegated listener, so the server-rendered hero and gallery stay server
 * components). Focus moves to Close and returns to the opener; Esc closes
 * (native); ←/→, Home/End, on-screen buttons and horizontal swipes move
 * between figures. Page scroll is locked while open. Images are only
 * requested once the viewer is first opened.
 */
export function ProjectLightbox({
  title,
  figures,
  children,
}: {
  title: string
  figures: readonly LightboxFigure[]
  children: ReactNode
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)
  const swipeRef = useRef<{ id: number; x: number; y: number; active: boolean } | null>(null)
  const suppressClickRef = useRef(false)

  const [index, setIndex] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const [dragX, setDragX] = useState(0)

  const total = figures.length
  const many = total > 1
  const figure = figures[index] ?? figures[0]

  // Navigating away with the viewer open (e.g. browser Back) must not leave the page locked.
  useEffect(() => {
    const dialog = dialogRef.current
    return () => {
      if (dialog?.open) unlockScroll()
    }
  }, [])

  function open(at: number, opener: HTMLElement) {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return
    openerRef.current = opener
    setIndex(at)
    setLoaded(true)
    setDragX(0)
    dialog.showModal()
    lockScroll()
    closeRef.current?.focus()
  }

  function close() {
    dialogRef.current?.close()
  }

  function go(step: number) {
    if (!many) return
    setIndex((current) => (current + step + total) % total)
  }

  function onTriggerClick(event: MouseEvent<HTMLDivElement>) {
    const trigger = (event.target as Element).closest<HTMLElement>('[data-lightbox-index]')
    if (!trigger || !event.currentTarget.contains(trigger)) return
    const at = Number(trigger.dataset.lightboxIndex)
    if (!Number.isInteger(at) || at < 0 || at >= total) return
    event.preventDefault()
    open(at, trigger)
  }

  function onDialogClose() {
    unlockScroll()
    setDragX(0)
    swipeRef.current = null
    const opener = openerRef.current
    openerRef.current = null
    if (opener?.isConnected) opener.focus({ preventScroll: true })
  }

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (!many) return
    const keys: Record<string, () => void> = {
      ArrowRight: () => go(1),
      ArrowLeft: () => go(-1),
      Home: () => setIndex(0),
      End: () => setIndex(total - 1),
    }
    const action = keys[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  // Touch / pen swipe. Vertical gestures are left alone (pinch-zoom stays native too).
  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    suppressClickRef.current = false
    if (!many || event.pointerType === 'mouse' || !event.isPrimary) return
    swipeRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY, active: false }
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const swipe = swipeRef.current
    if (!swipe || swipe.id !== event.pointerId) return
    const dx = event.clientX - swipe.x
    const dy = event.clientY - swipe.y
    if (!swipe.active) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return
      if (Math.abs(dy) > Math.abs(dx)) {
        swipeRef.current = null
        return
      }
      swipeRef.current = { ...swipe, active: true }
    }
    setDragX(dx)
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const swipe = swipeRef.current
    if (!swipe || swipe.id !== event.pointerId) return
    swipeRef.current = null
    const dx = event.clientX - swipe.x
    setDragX(0)
    if (!swipe.active) return
    suppressClickRef.current = true
    if (Math.abs(dx) >= SWIPE_DISTANCE) go(dx < 0 ? 1 : -1)
  }

  function onPointerCancel() {
    swipeRef.current = null
    setDragX(0)
  }

  // A click on the empty stage around the image closes, unless it ends a swipe.
  function onStageClick(event: MouseEvent<HTMLDivElement>) {
    if (suppressClickRef.current) {
      suppressClickRef.current = false
      return
    }
    if (event.target === event.currentTarget) close()
  }

  return (
    <>
      <div onClick={onTriggerClick}>{children}</div>

      <dialog
        ref={dialogRef}
        aria-label={`Figures — ${title}`}
        onClose={onDialogClose}
        onKeyDown={onKeyDown}
        className="r44-lightbox fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-carbon p-0 text-paper backdrop:bg-transparent"
      >
        <div className="flex h-full flex-col">
          {/* Top bar */}
          <div className="grid h-[var(--header-h)] shrink-0 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4 border-b border-paper/12 px-[var(--page-gutter)]">
            <p className="font-micro min-w-0 truncate text-steel">{title}</p>
            <p aria-hidden="true" className="font-label tabular">
              {pad(index + 1)} <span className="text-steel">/ {pad(total)}</span>
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              className="font-label -mr-1 flex min-h-11 items-center gap-2.5 justify-self-end px-3 ring-1 ring-paper/25 transition-colors duration-300 ring-inset hocus:bg-paper hocus:text-carbon"
            >
              Close <X aria-hidden="true" className="size-4" strokeWidth={1.75} />
            </button>
          </div>

          {/* Stage */}
          <div
            className="relative min-h-0 flex-1 touch-pan-y touch-pinch-zoom select-none [--lb-px:var(--page-gutter)] [--lb-py:clamp(1rem,3svh,2rem)] [container-type:size] md:[--lb-px:calc(var(--page-gutter)+3.75rem)]"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
          >
            {loaded
              ? figures.map((item, i) => {
                  const current = i === index
                  const { width, height } = item.src
                  const ratio = (width / height).toFixed(4)
                  const maxWidth = Math.round(width * 1.5)
                  return (
                    <div
                      key={item.number}
                      aria-hidden={!current}
                      inert={!current}
                      onClick={onStageClick}
                      className={cn(
                        'absolute inset-0 flex items-center justify-center px-[var(--lb-px)] py-[var(--lb-py)]',
                        'transition-[opacity,transform] ease-[var(--ease-out-expo)]',
                        current ? 'z-[1] opacity-100' : 'pointer-events-none opacity-0',
                      )}
                      style={{
                        transform: current ? `translate3d(${dragX}px, 0, 0)` : 'scale(0.985)',
                        transitionDuration: current && dragX !== 0 ? '0ms' : '600ms',
                      }}
                    >
                      <div
                        className="r44-lightbox-figure relative"
                        style={
                          {
                            width: `min(calc(100cqw - 2 * var(--lb-px)), calc((100cqh - 2 * var(--lb-py)) * ${ratio}), ${maxWidth}px)`,
                            aspectRatio: `${width} / ${height}`,
                          } as CSSProperties
                        }
                      >
                        <Image
                          src={item.src}
                          alt={item.alt}
                          fill
                          quality={90}
                          placeholder="blur"
                          sizes={`min(100vw, ${maxWidth}px)`}
                          draggable={false}
                          className="object-contain"
                        />
                        {item.render ? <RenderTag /> : null}
                      </div>
                    </div>
                  )
                })
              : null}

            {many ? (
              <>
                <StepButton direction="previous" onClick={() => go(-1)} className="absolute top-1/2 left-[var(--page-gutter)] z-[2] hidden -translate-y-1/2 md:grid" />
                <StepButton direction="next" onClick={() => go(1)} className="absolute top-1/2 right-[var(--page-gutter)] z-[2] hidden -translate-y-1/2 md:grid" />
              </>
            ) : null}
          </div>

          {/* Caption bar */}
          <div className="shrink-0 border-t border-paper/12 px-[var(--page-gutter)] pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <div className="flex items-start justify-between gap-6">
              <p aria-live="polite" aria-atomic="true" className="min-w-0 max-w-[70ch] text-[0.9375rem] leading-snug text-paper/85">
                <span className="font-micro tabular mr-3 text-signal">
                  Fig. {figure?.number}
                  <span className="sr-only"> of {pad(total)}.</span>
                </span>
                {figure?.render && !/^concept render/i.test(figure.alt) ? (
                  <span className="font-micro mr-3 text-steel">Concept render.</span>
                ) : null}
                {figure?.alt}
              </p>
              {many ? (
                <div className="flex shrink-0 gap-2 md:hidden">
                  <StepButton direction="previous" onClick={() => go(-1)} className="grid" />
                  <StepButton direction="next" onClick={() => go(1)} className="grid" />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}

function StepButton({
  direction,
  onClick,
  className,
}: {
  direction: 'previous' | 'next'
  onClick: () => void
  className?: string
}) {
  const Icon = direction === 'next' ? ArrowRight : ArrowLeft
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === 'next' ? 'Next figure' : 'Previous figure'}
      className={cn(
        'size-12 place-items-center bg-carbon/70 text-paper ring-1 ring-paper/25 transition-colors duration-300 ring-inset hocus:bg-paper hocus:text-carbon md:size-14',
        className,
      )}
    >
      <Icon aria-hidden="true" className="size-5" strokeWidth={1.5} />
    </button>
  )
}
