'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'

import { Route44Lockup } from '@/components/brand/route44-mark'
import { Magnetic } from '@/components/motion/magnetic'
import { MobileMenu } from '@/components/layout/mobile-menu'
import { cn } from '@/lib/cn'
import { ctaNav, primaryNav } from '@/lib/routes'

type Theme = 'dark' | 'light'

/**
 * Fixed header that:
 * - reads the `data-theme` of the section under it and flips its colours;
 * - becomes solid after the first scroll, hides on scroll down, returns on scroll up;
 * - opens a full-screen menu on small screens.
 */
export function SiteHeader() {
  const pathname = usePathname()
  const headerRef = useRef<HTMLElement>(null)
  const [theme, setTheme] = useState<Theme>('dark')
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  // Menu open state is tied to the path it was opened on, so any navigation closes it.
  const [menuPath, setMenuPath] = useState<string | null>(null)
  const menuOpen = menuPath === pathname

  // Theme: observe a 1px band at the header's vertical centre.
  const [viewportHeight, setViewportHeight] = useState(0)
  useEffect(() => {
    let timer = 0
    const measure = () => setViewportHeight(window.innerHeight)
    const onResize = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(measure, 150)
    }
    timer = window.setTimeout(measure, 0)
    window.addEventListener('resize', onResize)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  useEffect(() => {
    const header = headerRef.current
    if (!header || viewportHeight === 0) return
    const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-theme]')).filter(
      (element) => element !== header && !header.contains(element) && !element.closest('dialog'),
    )
    if (sections.length === 0) return
    const mid = Math.round(header.offsetHeight / 2)
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting)
        const last = visible[visible.length - 1]
        if (last) setTheme((last.target as HTMLElement).dataset.theme === 'light' ? 'light' : 'dark')
      },
      { rootMargin: `-${mid}px 0px -${Math.max(viewportHeight - mid - 1, 0)}px 0px`, threshold: 0 },
    )
    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [pathname, viewportHeight])

  // Scroll state: solid background and hide-on-scroll-down.
  useEffect(() => {
    let lastY = window.scrollY
    let frame = 0
    const update = () => {
      frame = 0
      const y = window.scrollY
      setScrolled(y > 24)
      const delta = y - lastY
      if (Math.abs(delta) > 6) {
        setHidden(delta > 0 && y > 480)
        lastY = y
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [pathname])

  // Reveal the header when focus moves into it from the keyboard.
  const onFocusCapture = () => setHidden(false)
  const closeMenu = useCallback(() => setMenuPath(null), [])

  const light = theme === 'light'

  return (
    <>
      <header
        ref={headerRef}
        data-header-theme={theme}
        data-hidden={hidden && !menuOpen ? 'true' : undefined}
        onFocusCapture={onFocusCapture}
        style={{ viewTransitionName: 'site-header' }}
        className={cn(
          'fixed inset-x-0 top-0 z-[100] transition-[transform,background-color,color,box-shadow] duration-500 ease-[var(--ease-out-expo)]',
          light ? 'text-carbon' : 'text-paper',
          scrolled && (light ? 'bg-paper/92 shadow-[0_1px_0_rgb(11_11_11/0.12)]' : 'bg-carbon/88 shadow-[0_1px_0_rgb(244_243_239/0.1)]'),
          scrolled && 'backdrop-blur-md',
          hidden && !menuOpen ? '-translate-y-full' : 'translate-y-0',
        )}
      >
        <div className="shell flex h-[var(--header-h)] items-center justify-between gap-6">
          {/* Accessible name starts with the visible lockup text (WCAG 2.5.3, label in name). */}
          <Link href="/" className="-m-2 p-2">
            <Route44Lockup />
            <span className="sr-only"> — home</span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {primaryNav.map((item, index) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      className="group font-label relative flex items-baseline gap-1.5 px-3.5 py-3"
                    >
                      <span className={cn('tabular text-[0.625rem] opacity-55', active && 'text-signal opacity-100')}>
                        0{index + 1}
                      </span>
                      <span>{item.label}</span>
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute inset-x-3.5 bottom-2 h-px origin-left bg-current transition-transform duration-500 ease-[var(--ease-out-expo)]',
                          active ? 'scale-x-100' : 'scale-x-0 group-hocus:scale-x-100',
                        )}
                      />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <Magnetic>
              <Link
                href={ctaNav.href}
                className="group font-display relative isolate inline-flex h-11 items-center gap-3 overflow-hidden bg-signal px-4 text-[0.95rem] font-semibold tracking-[0.06em] text-carbon uppercase before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-paper before:transition-transform before:duration-500 before:ease-[var(--ease-out-expo)] hocus:before:scale-y-100"
              >
                {ctaNav.label}
                <span aria-hidden="true" className="h-2 w-2 bg-carbon transition-transform duration-500 group-hocus:rotate-45" />
              </Link>
              </Magnetic>
            </div>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuPath(pathname)}
              className="font-label -mr-2 flex h-11 items-center gap-3 px-2 lg:hidden"
            >
              <span>Menu</span>
              <span aria-hidden="true" className="flex w-6 flex-col gap-[5px]">
                <span className="h-[1.5px] w-full bg-current" />
                <span className="h-[1.5px] w-2/3 self-end bg-current" />
              </span>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={closeMenu} />
    </>
  )
}
