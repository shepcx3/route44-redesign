import { Route44Shield } from '@/components/brand/route44-mark'
import { RegistrationMark } from '@/components/ui/crop-marks'
import { formatCoordinates, headquarters } from '@/content/locations'

/**
 * First-visit intro (homepage, once per session). Pure CSS: it never delays
 * rendering or interaction, and it is gone within 1.2 s. The boot script in
 * app/layout.tsx hides it for return visits, other entry pages and no-JS.
 */
export function Intro() {
  return (
    <div className="r44-intro" aria-hidden="true">
      <div className="blueprint absolute inset-0 opacity-70" />
      <RegistrationMark className="r44-intro-mark absolute top-5 left-5 text-paper/45" />
      <RegistrationMark className="r44-intro-mark absolute top-5 right-5 text-paper/45" />
      <RegistrationMark className="r44-intro-mark absolute bottom-5 left-5 text-paper/45" />
      <RegistrationMark className="r44-intro-mark absolute right-5 bottom-5 text-paper/45" />
      <div className="absolute inset-0 grid place-items-center">
        <div className="flex flex-col items-center gap-6">
          <div className="r44-intro-shield w-[clamp(4.5rem,11vw,7.5rem)] text-paper">
            <Route44Shield />
          </div>
          <p className="r44-intro-coords font-label text-steel">
            {formatCoordinates(headquarters.coordinates.lat, headquarters.coordinates.lng)}
          </p>
        </div>
      </div>
      <span className="r44-intro-bar absolute bottom-0 left-0 h-[3px] w-full bg-signal" />
    </div>
  )
}
