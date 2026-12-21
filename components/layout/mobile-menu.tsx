'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, type CSSProperties } from 'react'
import { X } from 'lucide-react'

import { Route44Shield } from '@/components/brand/route44-mark'
import { getLenis } from '@/components/motion/smooth-scroll'
import { company } from '@/content/company'
import { locations } from '@/content/locations'
import { cn } from '@/lib/cn'
import { primaryNav, routes } from '@/lib/routes'

const items = [...primaryNav, { label: 'Contact', href: routes.contact }] as const

/**
 * Full-screen navigation for small screens, built on a native modal <dialog>:
 * focus is trapped, the page behind is inert, and Esc closes it.
 */
export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      getLenis()?.stop()
      document.documentElement.style.overflow = 'hidden'
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const handleClose = () => {
      getLenis()?.start()
      document.documentElement.style.overflow = ''
      onClose()
    }
    dialog.addEventListener('close', handleClose)
    return () => dialog.removeEventListener('close', handleClose)
  }, [onClose])

  return (
    <dialog
      ref={dialogRef}
      id="site-menu"
      aria-label="Site menu"
      className="r44-menu fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none bg-carbon p-0 text-paper backdrop:bg-transparent lg:hidden"
    >
      <div className="blueprint flex h-full flex-col overflow-y-auto pb-[max(env(safe-area-inset-bottom),1.5rem)]">
        <div className="shell flex h-[var(--header-h)] shrink-0 items-center justify-between">
          <Link href="/" onClick={onClose} aria-label="Route44 — home" className="-m-2 p-2">
            <Route44Shield className="w-8" />
          </Link>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="font-label -mr-2 flex h-11 items-center gap-2 px-2"
          >
            Close <X aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </button>
        </div>

        <nav aria-label="Mobile" className="shell mt-6 flex-1">
          <ul className="border-t border-paper/15">
            {items.map((item, index) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`)
              return (
                <li key={item.href} className="r44-menu-item border-b border-paper/15" style={{ '--mi': index } as CSSProperties}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? 'page' : undefined}
                    className="group flex items-baseline justify-between gap-4 py-3"
                  >
                    <span className="display text-[clamp(3rem,15vw,5.5rem)] leading-[0.9]">{item.label}</span>
                    <span className={cn('font-label tabular', active ? 'text-signal' : 'text-steel')}>0{index + 1}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="shell r44-menu-meta mt-10 grid gap-6 text-sm">
          <a href={`mailto:${company.email}`} className="display text-3xl text-signal">
            {company.email}
          </a>
          <ul className="grid grid-cols-3 gap-3">
            {locations.map((location) => (
              <li key={location.slug} className="font-micro leading-relaxed text-steel">
                <span className="block text-paper">{location.city}</span>
                {location.province}
              </li>
            ))}
          </ul>
          <ul className="font-label flex gap-5">
            {company.socials.map((social) => (
              <li key={social.href}>
                <a href={social.href} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </dialog>
  )
}
