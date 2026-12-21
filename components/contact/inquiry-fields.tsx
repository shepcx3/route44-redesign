import { CircleAlert } from 'lucide-react'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'

import { cn } from '@/lib/cn'

/**
 * Building blocks of the inquiry "work order": numbered field groups and
 * ruled cells. Cells sit in a `gap-px` grid whose background draws the rules,
 * so every cell needs an opaque background.
 *
 * Focus rings and small orange text inside the paper sheet use `signal-deep`
 * (5.5:1 on paper, 4.9:1 on paper-2, 5.0:1 on the tinted invalid cells and
 * 3.2:1 on the carbon of a checked tile). The brighter `signal` is just under
 * 3:1 on paper, so here it only fills indicators that have a darker edge or
 * sit on carbon (5.9:1).
 */

export const fieldId = (name: string) => `inquiry-${name}`
export const errorId = (name: string) => `inquiry-${name}-error`
export const hintId = (name: string) => `inquiry-${name}-hint`

export function describedBy(...ids: (string | false | null | undefined)[]): string | undefined {
  const value = ids.filter(Boolean).join(' ')
  return value || undefined
}

const focusRing =
  'has-[:focus-visible]:z-[1] has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-signal-deep'

/** Opaque, lightly tinted paper for invalid cells, plus a signal bar on the left edge. */
const invalidCell =
  'bg-[color-mix(in_srgb,var(--color-signal)_7%,var(--color-paper))] before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-signal-deep'

/* -------------------------------------------------------------------------- */
/* Group                                                                      */
/* -------------------------------------------------------------------------- */

export function FormGroup({
  id,
  number,
  title,
  note,
  children,
  className,
}: {
  id: string
  number: string
  title: string
  note?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <div
      role="group"
      aria-labelledby={`${id}-title`}
      className={cn(
        'border-t border-carbon md:grid md:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] lg:grid-cols-[minmax(0,13.5rem)_minmax(0,1fr)]',
        className,
      )}
    >
      <div className="px-4 pt-5 pb-4 sm:px-5 md:border-r md:border-carbon md:pb-6">
        <div className="flex items-baseline gap-3 md:block">
          <span aria-hidden="true" className="font-label tabular text-signal-deep">
            {number}
          </span>
          <h3 id={`${id}-title`} className="display text-[1.75rem] leading-[0.92] md:mt-3">
            {title}
          </h3>
        </div>
        {note ? <p className="mt-2 max-w-[34rem] text-[0.9375rem] leading-snug text-ink-muted md:mt-4">{note}</p> : null}
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-px border-t border-carbon/50 bg-carbon/50 sm:grid-cols-2 md:border-t-0">
        {children}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Messages                                                                   */
/* -------------------------------------------------------------------------- */

export function FieldError({ id, message, className }: { id: string; message?: string; className?: string }) {
  if (!message) return null
  return (
    <p id={id} className={cn('mt-2 flex items-start gap-2 text-[0.9375rem] leading-snug font-medium text-signal-deep', className)}>
      <CircleAlert aria-hidden="true" className="mt-[0.15em] size-4 shrink-0" strokeWidth={2} />
      <span>
        <span className="sr-only">Error: </span>
        {message}
      </span>
    </p>
  )
}

function Hint({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="mt-1.5 text-[0.9375rem] leading-snug text-ink-muted">
      {children}
    </p>
  )
}

function Label({ htmlFor, label, optional, aside }: { htmlFor: string; label: string; optional?: boolean; aside?: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <label htmlFor={htmlFor} className="font-label flex grow items-baseline justify-between gap-3 text-ink-muted">
        <span>{label}</span>
        {optional ? <span className="font-micro">Optional</span> : null}
      </label>
      {aside}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Text inputs                                                                */
/* -------------------------------------------------------------------------- */

const cellBase = 'relative min-w-0 bg-paper px-4 pt-3.5 pb-3 sm:px-5'

const inputBase =
  'block w-full min-w-0 bg-transparent text-lg leading-snug text-carbon outline-none placeholder:text-ink-muted/80 autofill:shadow-[inset_0_0_0_100rem_var(--color-paper-2)]'

interface TextFieldProps extends Omit<ComponentPropsWithoutRef<'input'>, 'id' | 'className' | 'name' | 'required'> {
  name: string
  label: string
  registration: UseFormRegisterReturn
  optional?: boolean
  hint?: ReactNode
  error?: string
  className?: string
}

export function TextField({ name, label, registration, optional, hint, error, className, ...inputProps }: TextFieldProps) {
  const id = fieldId(name)
  return (
    <div className={cn(cellBase, focusRing, error && invalidCell, className)}>
      <Label htmlFor={id} label={label} optional={optional} />
      {hint ? <Hint id={hintId(name)}>{hint}</Hint> : null}
      <input
        id={id}
        {...inputProps}
        {...registration}
        required={!optional}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hint ? hintId(name) : null, error ? errorId(name) : null)}
        className={cn(inputBase, 'mt-1 min-h-11')}
      />
      <FieldError id={errorId(name)} message={error} />
    </div>
  )
}

interface TextAreaFieldProps extends Omit<ComponentPropsWithoutRef<'textarea'>, 'id' | 'className' | 'name' | 'required'> {
  name: string
  label: string
  registration: UseFormRegisterReturn
  hint?: ReactNode
  error?: string
  /** Shown at the end of the label row, e.g. a character counter. */
  aside?: ReactNode
  className?: string
}

export function TextAreaField({ name, label, registration, hint, error, aside, className, ...textareaProps }: TextAreaFieldProps) {
  const id = fieldId(name)
  return (
    <div className={cn(cellBase, focusRing, error && invalidCell, className)}>
      <Label htmlFor={id} label={label} aside={aside} />
      {hint ? <Hint id={hintId(name)}>{hint}</Hint> : null}
      <textarea
        id={id}
        {...textareaProps}
        {...registration}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(hint ? hintId(name) : null, error ? errorId(name) : null)}
        className={cn(inputBase, 'mt-3 min-h-44 resize-y leading-relaxed')}
      />
      <FieldError id={errorId(name)} message={error} />
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/* Choice tiles (checkbox / radio)                                            */
/* -------------------------------------------------------------------------- */

/**
 * A fieldset cell whose options render as toggle tiles in their own ruled
 * grid. The legend is a normal block at the top; tiles follow below.
 */
export function ChoiceGroup({
  name,
  legend,
  hint,
  error,
  radio,
  children,
  className,
  tilesClassName,
}: {
  name: string
  legend: string
  hint?: ReactNode
  error?: string
  /** Renders as a radio group (single choice). */
  radio?: boolean
  children: ReactNode
  className?: string
  tilesClassName?: string
}) {
  return (
    <fieldset
      role={radio ? 'radiogroup' : undefined}
      aria-invalid={radio && error ? true : undefined}
      aria-describedby={describedBy(hint ? hintId(name) : null)}
      className={cn('relative min-w-0 bg-paper sm:col-span-2', error && invalidCell, className)}
    >
      <legend className="font-label float-left w-full px-4 pt-3.5 text-ink-muted sm:px-5">{legend}</legend>
      <div className="clear-both px-4 pb-3.5 sm:px-5">
        {hint ? <Hint id={hintId(name)}>{hint}</Hint> : null}
        <FieldError id={errorId(name)} message={error} />
      </div>
      <div className={cn('grid gap-px border-t border-carbon/50 bg-carbon/50', tilesClassName)}>{children}</div>
    </fieldset>
  )
}

interface ChoiceTileProps extends Omit<ComponentPropsWithoutRef<'input'>, 'type' | 'id' | 'className' | 'name'> {
  id: string
  type: 'checkbox' | 'radio'
  label: string
  index?: string
  registration: UseFormRegisterReturn
  invalid?: boolean
  /**
   * `stack` puts the indicator and index above the label from the `xs`
   * breakpoint up, for tiles in a two-column grid with long labels. Below `xs`
   * the tiles are a single column of rows.
   */
  layout?: 'row' | 'stack'
}

export function ChoiceTile({ id, type, label, index, registration, invalid, layout = 'row', ...inputProps }: ChoiceTileProps) {
  const stack = layout === 'stack'
  return (
    <label
      htmlFor={id}
      className={cn(
        'group/tile relative flex cursor-pointer bg-paper transition-colors duration-200 select-none',
        stack
          ? 'min-h-16 items-center gap-3 px-3.5 py-3 xs:min-h-24 xs:flex-wrap xs:content-between xs:gap-y-3 xs:px-4 xs:pt-3.5 xs:pb-4 sm:px-5'
          : 'min-h-16 items-center gap-3 px-3.5 py-3 sm:gap-4 sm:px-5',
        'hover:bg-paper-2 has-[:checked]:bg-carbon has-[:checked]:text-paper',
        focusRing,
      )}
    >
      <input
        id={id}
        type={type}
        {...inputProps}
        {...registration}
        aria-invalid={type === 'checkbox' && invalid ? true : undefined}
        // Invisible but covering the whole tile, so pointer, voice control and
        // screen-reader focus highlights all line up with what people see.
        className="absolute inset-0 z-[1] m-0 size-full cursor-pointer appearance-none opacity-0"
      />
      <span
        aria-hidden="true"
        className={cn(
          'grid size-5 shrink-0 place-items-center border border-ink-muted transition-colors duration-200',
          'group-has-[:checked]/tile:border-signal group-has-[:checked]/tile:bg-signal',
          type === 'radio' && 'rounded-full',
        )}
      >
        {type === 'radio' ? (
          <span className="size-2 rounded-full bg-carbon opacity-0 group-has-[:checked]/tile:opacity-100" />
        ) : (
          <svg viewBox="0 0 12 12" className="size-3 text-carbon opacity-0 group-has-[:checked]/tile:opacity-100" fill="none">
            <path d="M2 6.5 4.75 9 10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
          </svg>
        )}
      </span>
      <span
        className={cn(
          'min-w-0 font-display text-[1.1875rem] leading-tight font-semibold tracking-[0.02em] text-balance uppercase',
          stack ? 'grow xs:order-last xs:basis-full' : 'grow',
        )}
      >
        {label}
      </span>
      {index ? (
        <span
          aria-hidden="true"
          className={cn(
            'font-micro tabular text-ink-muted group-has-[:checked]/tile:text-steel',
            stack ? 'self-start pt-0.5 xs:ml-auto xs:self-center xs:pt-0' : 'self-start pt-0.5',
          )}
        >
          {index}
        </span>
      ) : null}
    </label>
  )
}

/* -------------------------------------------------------------------------- */
/* Single checkbox (consent)                                                  */
/* -------------------------------------------------------------------------- */

export function CheckboxField({
  name,
  registration,
  error,
  children,
  className,
}: {
  name: string
  registration: UseFormRegisterReturn
  error?: string
  children: ReactNode
  className?: string
}) {
  const id = fieldId(name)
  return (
    <div className={cn('group/check relative bg-paper px-4 py-4 sm:col-span-2 sm:px-5', error && invalidCell, className)}>
      <input
        id={id}
        type="checkbox"
        {...registration}
        required
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(error && errorId(name))}
        // Invisible, laid over the drawn box below; the whole label toggles it too.
        className="absolute top-[1.125rem] left-4 z-[1] m-0 size-5 cursor-pointer appearance-none opacity-0 sm:left-5"
      />
      <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-4 leading-snug text-carbon">
        <span
          aria-hidden="true"
          className={cn(
            'mt-[0.125rem] grid size-5 shrink-0 place-items-center border border-ink-muted transition-colors duration-200',
            'group-has-[input:checked]/check:border-carbon group-has-[input:checked]/check:bg-signal',
            'group-has-[input:focus-visible]/check:outline-2 group-has-[input:focus-visible]/check:outline-offset-2 group-has-[input:focus-visible]/check:outline-signal-deep',
          )}
        >
          <svg
            viewBox="0 0 12 12"
            className="size-3 text-carbon opacity-0 group-has-[input:checked]/check:opacity-100"
            fill="none"
          >
            <path d="M2 6.5 4.75 9 10 3" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
          </svg>
        </span>
        <span className="grow">{children}</span>
      </label>
      <FieldError id={errorId(name)} message={error} className="ml-9" />
    </div>
  )
}
