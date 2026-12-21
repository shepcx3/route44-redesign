/**
 * Client-side capability checks shared by the motion layer.
 *
 * `lite` is set on <html> before first paint by the boot script in
 * app/layout.tsx (Save-Data, ≤ 2 GB device memory or ≤ 2 CPU cores).
 */
export function isLiteDevice(): boolean {
  return document.documentElement.classList.contains('lite')
}

/** True when rich pointer effects make sense: fine pointer, motion allowed, capable device. */
export function allowsRichMotion(): boolean {
  return (
    window.matchMedia('(pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches &&
    !isLiteDevice()
  )
}
