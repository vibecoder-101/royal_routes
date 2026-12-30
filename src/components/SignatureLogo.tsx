import { useLayoutEffect, useRef } from 'react'

const SESSION_KEY = 'royal-routes-kashmir-signature-played'
let hasPlayed = false

export function shouldPlaySignatureIntro() {
  if (hasPlayed || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    return !sessionStorage.getItem(SESSION_KEY)
  } catch {
    return true
  }
}

function progress(time: number, start: number, end: number) {
  return Math.max(0, Math.min(1, (time - start) / (end - start)))
}

function smooth(value: number) {
  return value * value * (3 - 2 * value)
}

export function SignatureLogoIntro({ onReveal, onFinish }: { onReveal: () => void; onFinish: () => void }) {
  const screen = useRef<HTMLDivElement>(null)
  const ring = useRef<SVGCircleElement>(null)
  const emblem = useRef<HTMLImageElement>(null)
  const wordmark = useRef<HTMLSpanElement>(null)

  useLayoutEffect(() => {
    if (!shouldPlaySignatureIntro()) {
      onFinish()
      return
    }

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const overlay = screen.current
    const ringEl = ring.current
    const emblemEl = emblem.current
    const nameEl = wordmark.current
    if (!overlay || !ringEl || !emblemEl || !nameEl) {
      onFinish()
      return
    }

    const revealEnd = 1900
    const fadeEnd = 2250

    let frame = 0
    let startedAt: number | undefined
    let pageRevealed = false

    const preferStill = () => {
      if (motion.matches) {
        cancelAnimationFrame(frame)
        onFinish()
      }
    }

    const draw = (now: number) => {
      if (startedAt === undefined) {
        startedAt = now
        hasPlayed = true
        try {
          sessionStorage.setItem(SESSION_KEY, '1')
        } catch {
          // Keep one-time playback for this visit even if sessionStorage is restricted.
        }
      }

      const time = now - startedAt
      if (time >= fadeEnd) {
        onFinish()
        return
      }

      const ringProg = smooth(progress(time, 0, 820))
      const emblemProg = smooth(progress(time, 180, 1080))
      const textProg = smooth(progress(time, 760, 1480))

      ringEl.style.opacity = String(ringProg * 0.9)
      ringEl.style.strokeDasharray = ringProg >= 1 ? 'none' : '1 1'
      ringEl.style.strokeDashoffset = ringProg >= 1 ? '0' : String(1 - ringProg)

      emblemEl.style.opacity = String(emblemProg)
      emblemEl.style.transform = `scale(${0.86 + 0.14 * emblemProg})`

      nameEl.style.opacity = String(textProg)
      nameEl.style.transform = `translateY(${(1 - textProg) * 12}px)`

      if (time >= revealEnd) {
        if (!pageRevealed) {
          pageRevealed = true
          onReveal()
        }
        overlay.style.opacity = String(1 - smooth(progress(time, revealEnd, fadeEnd)))
      }

      frame = requestAnimationFrame(draw)
    }

    ringEl.style.strokeDasharray = '1 1'
    ringEl.style.strokeDashoffset = '1'
    ringEl.style.opacity = '0'
    emblemEl.style.opacity = '0'
    nameEl.style.opacity = '0'

    motion.addEventListener('change', preferStill)
    frame = requestAnimationFrame(draw)

    return () => {
      motion.removeEventListener('change', preferStill)
      cancelAnimationFrame(frame)
    }
  }, [onReveal, onFinish])

  return (
    <div className="signature-intro" ref={screen} role="img" aria-label="Royal Routes Kashmir">
      <div className="relative flex items-center justify-center signature-logo-mark">
        <svg
          className="absolute inset-0 h-full w-full -rotate-90 pointer-events-none"
          viewBox="0 0 120 120"
          fill="none"
          aria-hidden="true"
        >
          <circle
            ref={ring}
            cx="60"
            cy="60"
            r="57"
            stroke="#E2BC6B"
            strokeWidth="1.25"
            strokeLinecap="round"
            pathLength="1"
            strokeDasharray="1 1"
            strokeDashoffset="1"
          />
        </svg>
        <img
          ref={emblem}
          src="/royal-routes-logo.png"
          alt=""
          aria-hidden="true"
          className="h-[88%] w-[88%] rounded-full object-contain drop-shadow-[0_14px_34px_rgba(0,0,0,0.45)]"
          draggable={false}
        />
      </div>
      <span className="signature-logo-name" ref={wordmark}>
        <span>Royal Routes</span>
        <span className="signature-logo-descriptor">Kashmir</span>
      </span>
    </div>
  )
}
