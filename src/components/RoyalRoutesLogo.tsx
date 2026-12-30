interface RoyalRoutesLogoProps {
  className?: string
  size?: number
  showWordmark?: boolean
  light?: boolean
}

/**
 * Circular Mughal royal seal emblem for Royal Routes Kashmir:
 * scalloped antique-gold medallion, 5-lobed Chinar crown, sunrise behind
 * snow-capped Pir Panjal peaks, and a traditional Shikara gliding on Dal Lake.
 */
export function RoyalRoutesCrestSvg({
  className = '',
  ariaHidden = true,
  ariaLabel = 'Royal Routes Kashmir',
}: {
  className?: string
  light?: boolean
  ariaHidden?: boolean
  ariaLabel?: string
}) {
  return (
    <img
      src="/royal-routes-logo.png"
      alt={ariaHidden ? '' : ariaLabel}
      aria-hidden={ariaHidden || undefined}
      className={`block h-full w-full rounded-full object-contain select-none ${className}`}
      draggable={false}
    />
  )
}

export function RoyalRoutesLogo({
  className = '',
  size = 44,
  showWordmark = true,
  light = false,
}: RoyalRoutesLogoProps) {
  return (
    <span className={`royal-routes-logo ${light ? 'royal-routes-logo-light' : ''} ${className}`}>
      <span className="royal-routes-mark" style={{ width: size, height: size }}>
        <RoyalRoutesCrestSvg
          light={light}
          ariaHidden={showWordmark}
          ariaLabel="Royal Routes Kashmir"
        />
      </span>
      {showWordmark && (
        <span className="royal-routes-wordmark">
          <span className="royal-routes-name">Royal Routes</span>{' '}
          <span className="royal-routes-descriptor">Kashmir</span>
        </span>
      )}
    </span>
  )
}
