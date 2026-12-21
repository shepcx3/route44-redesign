import type { Route } from 'next'
import Link from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'

import { cn } from '@/lib/cn'

type Variant = 'primary' | 'outline' | 'outline-dark' | 'carbon'

const base =
  'group/btn relative isolate inline-flex min-h-14 items-center justify-between gap-5 overflow-hidden whitespace-nowrap px-5 font-display text-[1.0625rem] font-semibold tracking-[0.06em] uppercase transition-colors duration-300 sm:px-6'

const variants: Record<Variant, string> = {
  // Orange plate with carbon type (5.9:1). Hover fills with paper from below,
  // or with carbon on light sections, where a paper fill would vanish.
  primary:
    'bg-signal text-carbon before:bg-paper in-data-[theme=light]:before:bg-carbon in-data-[theme=light]:hocus:text-paper',
  // Hairline outline on dark sections.
  outline: 'text-paper ring-1 ring-inset ring-paper/35 before:bg-paper hocus:text-carbon',
  // Hairline outline on light sections.
  'outline-dark': 'text-carbon ring-1 ring-inset ring-carbon/35 before:bg-carbon hocus:text-paper',
  // Carbon plate for orange surfaces. Hover fills with paper.
  carbon: 'bg-carbon text-paper before:bg-paper hocus:text-carbon',
}

const wipe =
  'before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:transition-transform before:duration-500 before:ease-[var(--ease-out-expo)] hocus:before:scale-y-100'

function Inner({ children, icon }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <>
      <span>{children}</span>
      <span
        aria-hidden="true"
        className="relative grid size-6 place-items-center overflow-hidden transition-transform duration-500 ease-[var(--ease-out-expo)]"
      >
        {icon ?? (
          <>
            <ArrowUpRight
              className="size-5 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hocus/btn:translate-x-6 group-hocus/btn:-translate-y-6"
              strokeWidth={1.75}
            />
            <ArrowUpRight
              className="absolute size-5 -translate-x-6 translate-y-6 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hocus/btn:translate-x-0 group-hocus/btn:translate-y-0"
              strokeWidth={1.75}
            />
          </>
        )}
      </span>
    </>
  )
}

interface ButtonLinkProps extends Omit<ComponentPropsWithoutRef<typeof Link>, 'href' | 'className'> {
  href: Route
  variant?: Variant
  className?: string
  icon?: ReactNode
  children: ReactNode
}

export function ButtonLink({ href, variant = 'primary', className, icon, children, ...rest }: ButtonLinkProps) {
  return (
    <Link href={href} className={cn(base, wipe, variants[variant], className)} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </Link>
  )
}

interface ButtonAnchorProps extends Omit<ComponentPropsWithoutRef<'a'>, 'className'> {
  variant?: Variant
  className?: string
  icon?: ReactNode
  children: ReactNode
}

/** For mailto:, tel: and external links. */
export function ButtonAnchor({ variant = 'primary', className, icon, children, ...rest }: ButtonAnchorProps) {
  return (
    <a className={cn(base, wipe, variants[variant], className)} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </a>
  )
}

interface ButtonProps extends Omit<ComponentPropsWithoutRef<'button'>, 'className'> {
  variant?: Variant
  className?: string
  icon?: ReactNode
  children: ReactNode
}

export function Button({ variant = 'primary', className, icon, children, type = 'button', ...rest }: ButtonProps) {
  return (
    <button type={type} className={cn(base, wipe, variants[variant], 'disabled:cursor-not-allowed', className)} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </button>
  )
}
