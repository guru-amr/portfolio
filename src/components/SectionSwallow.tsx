import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'
import './SwallowBird.css'

type PerchConfig = {
  selector: string
  xRatio: number
  yOffset?: number
  yRatio?: number
  from: 'left' | 'right'
  faceRight?: boolean
  darkBg?: boolean
  scale?: number
}

const SECTION_PERCHES: Record<string, PerchConfig> = {
  about: {
    selector: '.about .portrait',
    xRatio: 0.78,
    yOffset: 0,
    from: 'right',
    darkBg: false,
    scale: 1.08,
  },
  projects: {
    selector: '.projects-chroma .chroma-card',
    xRatio: 0.76,
    yOffset: 0,
    from: 'right',
    darkBg: true,
    scale: 0.96,
  },
  education: {
    selector: '.education .edu-map-card--dest, .education .edu-map-stop--below-end .edu-map-pin',
    xRatio: 0.72,
    yOffset: 0,
    from: 'left',
    darkBg: false,
    scale: 1,
  },
  skills: {
    selector: '.skills .skill-card',
    xRatio: 0.74,
    yOffset: 0,
    from: 'right',
    darkBg: false,
    scale: 0.96,
  },
  experience: {
    selector: '.experience-card',
    xRatio: 0.62,
    yOffset: 0,
    from: 'left',
    darkBg: false,
    scale: 1.02,
  },
  contact: {
    selector: '#contact .cp-card',
    xRatio: 0.78,
    yOffset: 0,
    from: 'right',
    darkBg: false,
    scale: 1.04,
  },
  achievements: {
    selector: '.achievements-page',
    xRatio: 0.56,
    yRatio: 0.24,
    from: 'left',
    darkBg: true,
    scale: 1.08,
  },
}

const bezier = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const u = 1 - t
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3
}

const bezierTangent = (p0: number, p1: number, p2: number, p3: number, t: number) => {
  const u = 1 - t
  return 3 * u * u * (p1 - p0) + 6 * u * t * (p2 - p1) + 3 * t * t * (p3 - p2)
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const easeOutQuint = (t: number) => 1 - Math.pow(1 - t, 5)
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

type Props = {
  sectionId?: string
  scrollRef: RefObject<HTMLDivElement | null>
}

export default function SectionSwallow({ sectionId, scrollRef }: Props) {
  const config = sectionId ? SECTION_PERCHES[sectionId] : undefined
  const layerRef = useRef<HTMLDivElement>(null)
  const birdRef = useRef<HTMLDivElement>(null)
  const flyingRef = useRef<SVGGElement>(null)
  const frontWingRef = useRef<SVGPathElement>(null)
  const backWingRef = useRef<SVGPathElement>(null)
  const flightLegsRef = useRef<SVGGElement>(null)
  const perchedRef = useRef<SVGGElement>(null)
  const perchedBodyRef = useRef<SVGGElement>(null)
  const headRef = useRef<SVGGElement>(null)
  const tailRef = useRef<SVGGElement>(null)
  const eyelidRef = useRef<SVGLineElement>(null)

  useEffect(() => {
    if (!config) return undefined
    const layer = layerRef.current
    const scrollEl = scrollRef.current
    const bird = birdRef.current
    const flying = flyingRef.current
    const frontWing = frontWingRef.current
    const backWing = backWingRef.current
    const flightLegs = flightLegsRef.current
    const perched = perchedRef.current
    const perchedBody = perchedBodyRef.current
    const head = headRef.current
    const tail = tailRef.current
    const eyelid = eyelidRef.current
    if (!layer || !scrollEl || !bird || !flying || !frontWing || !backWing || !flightLegs || !perched || !perchedBody || !head || !tail || !eyelid) {
      return undefined
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let phase: 'waiting' | 'approaching' | 'perched' = reducedMotion ? 'perched' : 'waiting'
    let phaseTime = 0
    let globalTime = 0
    let wingPhase = 0
    let settleTimer = 0
    let nextTiltAt = 2.2
    let tiltTarget = 0
    let tiltCurrent = 0
    let nextBlinkAt = 3
    let startX = 0
    let startY = 0
    let cp1X = 0
    let cp1Y = 0
    let cp2X = 0
    let cp2Y = 0
    let alive = true
    let raf = 0
    let last = performance.now()
    const baseScale = config.scale ?? 1
    const fromRight = config.from === 'right'
    const darkStroke = config.darkBg ? 'rgba(246, 238, 224, 0.42)' : undefined

    const showFlight = (isFlying: boolean) => {
      flying.style.opacity = isFlying ? '1' : '0'
      perched.style.opacity = isFlying ? '0' : '1'
    }

    const readTarget = () => {
      const el = scrollEl.querySelector<HTMLElement>(config.selector)
      if (!el) return null
      const layerRect = layer.getBoundingClientRect()
      const rect = el.getBoundingClientRect()
      if (rect.width < 10 || rect.height < 10) return null
      const x = rect.left - layerRect.left + rect.width * config.xRatio
      const y =
        rect.top -
        layerRect.top +
        (config.yRatio !== undefined ? rect.height * config.yRatio : (config.yOffset ?? 0))
      return { x, y, width: layerRect.width }
    }

    const applyFlightWings = (flap: number, flare: number) => {
      const frontAngle = flap * (1 - flare * 0.4) - flare * 38
      const backAngle = -flap * 0.72 * (1 - flare * 0.45) - flare * 24
      frontWing.setAttribute('transform', `rotate(${frontAngle.toFixed(1)} -2 -10)`)
      backWing.setAttribute('transform', `rotate(${backAngle.toFixed(1)} 2 -11)`)
      flightLegs.style.opacity = flare > 0.2 ? String(clamp((flare - 0.2) * 1.6, 0, 1)) : '0'
    }

    const startApproach = (pt: { x: number; y: number; width: number }) => {
      const isNarrow = window.innerWidth <= 680
      if (fromRight) {
        startX = pt.width + 40
        startY = Math.max(-24, pt.y - (isNarrow ? 120 : 185))
        const spanX = Math.max(180, startX - pt.x)
        cp1X = startX - spanX * 0.34
        cp1Y = pt.y + (isNarrow ? 65 : 110)
        cp2X = pt.x + spanX * 0.22
        cp2Y = pt.y - (isNarrow ? 95 : 135)
      } else {
        startX = -40
        startY = Math.max(-24, pt.y - (isNarrow ? 120 : 185))
        const spanX = Math.max(180, pt.x - startX)
        cp1X = startX + spanX * 0.32
        cp1Y = pt.y + (isNarrow ? 70 : 120)
        cp2X = pt.x - spanX * 0.2
        cp2Y = pt.y - (isNarrow ? 95 : 140)
      }
      phase = 'approaching'
      phaseTime = 0
      showFlight(true)
      bird.style.opacity = '1'
    }

    const tick = (now: number) => {
      raf = 0
      if (!alive) return
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      globalTime += dt
      phaseTime += dt

      const pt = readTarget()
      if (!pt) {
        bird.style.opacity = '0'
        raf = requestAnimationFrame(tick)
        return
      }

      const scale = clamp(baseScale * (window.innerWidth <= 680 ? 0.78 : 1), 0.72, 1.15)

      if (reducedMotion) {
        showFlight(false)
        bird.style.opacity = '1'
        bird.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`
        raf = requestAnimationFrame(tick)
        return
      }

      if (phase === 'waiting') {
        bird.style.opacity = '0'
        // Wait for SectionPage boat + shark chase reveal (~2.35 s) before gliding in.
        if (phaseTime >= 2.4) startApproach(pt)
      } else if (phase === 'approaching') {
        const duration = 1.95
        const rawT = clamp(phaseTime / duration, 0, 1)
        const t = rawT < 0.72 ? easeInOutCubic(rawT / 0.72) * 0.74 : 0.74 + easeOutQuint((rawT - 0.72) / 0.28) * 0.26
        const flare = rawT > 0.74 ? Math.sin(((rawT - 0.74) / 0.26) * Math.PI * 0.65) : 0
        const destX = pt.x
        const destY = pt.y - flare * 13

        const x = bezier(startX, cp1X, cp2X, destX, t)
        const y = bezier(startY, cp1Y, cp2Y, destY, t)
        const vx = bezierTangent(startX, cp1X, cp2X, destX, t)
        const vy = bezierTangent(startY, cp1Y, cp2Y, destY, t)

        let angleDeg: number
        let scaleX = scale
        if (fromRight) {
          const travelDeg = clamp((Math.atan2(vy, -vx) * 180) / Math.PI, -46, 46)
          angleDeg = -(travelDeg * (1 - flare) - flare * 20)
          scaleX = -scale
        } else {
          const travelDeg = clamp((Math.atan2(vy, vx) * 180) / Math.PI, -46, 46)
          angleDeg = travelDeg * (1 - flare) - flare * 20
        }

        wingPhase += dt * (flare > 0.15 ? 36 : 22)
        applyFlightWings(Math.sin(wingPhase) * 44, flare)

        bird.style.opacity = String(clamp(rawT * 12, 0, 1))
        bird.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${angleDeg.toFixed(2)}deg) scale(${scaleX.toFixed(3)}, ${scale.toFixed(3)})`

        if (rawT >= 1) {
          phase = 'perched'
          phaseTime = 0
          settleTimer = 0.28
          showFlight(false)
        }
      } else {
        settleTimer = Math.max(0, settleTimer - dt)
        const settle = settleTimer / 0.28
        const squashY = 1 - Math.sin(settle * Math.PI) * 0.12
        const squashX = 1 + Math.sin(settle * Math.PI) * 0.08
        const breathe = 1 + Math.sin(globalTime * 2.1) * 0.024
        const tailBob = Math.sin(globalTime * 1.9) * 3

        if (globalTime >= nextTiltAt) {
          tiltTarget = tiltTarget === 0 ? (Math.random() > 0.5 ? -13 : 9) : 0
          nextTiltAt = globalTime + (tiltTarget === 0 ? 2.4 + Math.random() * 2.8 : 0.9 + Math.random() * 1.1)
        }
        tiltCurrent += (tiltTarget - tiltCurrent) * (1 - Math.exp(-dt * 8))

        const blinking = globalTime >= nextBlinkAt && globalTime < nextBlinkAt + 0.12
        if (globalTime >= nextBlinkAt + 0.12) nextBlinkAt = globalTime + 2.8 + Math.random() * 3.6
        eyelid.style.opacity = blinking ? '1' : '0'

        perchedBody.setAttribute('transform', `scale(${squashX.toFixed(3)} ${(squashY * breathe).toFixed(3)})`)
        head.setAttribute('transform', `rotate(${tiltCurrent.toFixed(2)} -3 -20)`)
        tail.setAttribute('transform', `rotate(${tailBob.toFixed(2)} 7 -9)`)

        bird.style.opacity = '1'
        bird.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) scale(${(config.faceRight ? -scale : scale).toFixed(3)}, ${scale.toFixed(3)})`
      }

      raf = requestAnimationFrame(tick)
    }

    if (darkStroke) {
      flying.setAttribute('stroke', darkStroke)
      flying.setAttribute('stroke-width', '0.6')
      perched.setAttribute('stroke', darkStroke)
      perched.setAttribute('stroke-width', '0.5')
    }

    raf = requestAnimationFrame(tick)

    return () => {
      alive = false
      cancelAnimationFrame(raf)
    }
  }, [config, scrollRef])

  if (!config) return null

  return (
    <div ref={layerRef} className="swallow-layer" aria-hidden="true">
      <div
        ref={birdRef}
        className={`swallow-bird${config.darkBg ? ' swallow-bird--dark' : ''}`}
      >
        <svg viewBox="-34 -42 68 54" className="swallow-bird__svg">
          <g ref={flyingRef} className="swallow-group" style={{ opacity: 0 }}>
            <path
              ref={backWingRef}
              d="M -2 -11 C -6 -22 -14 -28 -25 -29 C -18 -20 -12 -14 -8 -9 Z"
              fill="#312b26"
            />
            <path d="M -11 -9 L -30 -16 L -20 -8 L -32 -2 L -10 -4 Z" fill="#1c1917" />
            <path
              d="M -13 -8 C -9 -14 5 -15 13 -10 C 17 -8 19 -6 17 -4 C 12 -1 2 -1 -8 -4 C -12 -5 -14 -6 -13 -8 Z"
              fill="#1c1917"
            />
            <path d="M -8 -4 C 1 -1 11 -2 15 -5 C 12 -2 2 0 -7 -2 Z" fill="#f6eee0" />
            <path d="M 10 -6 C 13 -6 15 -5 16 -4 C 14 -3 11 -3 9 -4 Z" fill="#c2410c" />
            <path d="M 16 -8 L 22 -7 L 16 -5 Z" fill="#1c1917" />
            <circle cx="14" cy="-8.5" r="0.9" fill="#f6eee0" />
            <g ref={flightLegsRef} stroke="#2c241e" strokeWidth="1.2" strokeLinecap="round" style={{ opacity: 0 }}>
              <path d="M 1 -2 L 4 4 M 4 4 L 7 4 M 4 4 L 2 5.5" />
              <path d="M -2 -2 L 0 4 M 0 4 L 3 4" />
            </g>
            <path
              ref={frontWingRef}
              d="M 1 -10 C -4 -23 -15 -31 -27 -33 C -20 -20 -13 -12 -6 -6 C -2 -4 2 -6 1 -10 Z"
              fill="#1c1917"
              stroke={config.darkBg ? 'rgba(246, 238, 224, 0.45)' : '#3f3730'}
              strokeWidth="0.6"
            />
          </g>

          <g ref={perchedRef} className="swallow-group" style={{ opacity: 0 }}>
            <ellipse cx="0" cy="0.5" rx="7" ry="1.3" fill={config.darkBg ? 'rgba(246, 238, 224, 0.2)' : 'rgba(28, 25, 23, 0.24)'} />
            <g stroke={config.darkBg ? '#e5dccb' : '#29221d'} strokeWidth="1.35" strokeLinecap="round" fill="none">
              <path d="M -2 -7 L -2.5 0 M -5 0 L 0 0 M -4.2 -0.8 L -2.5 0" />
              <path d="M 2.5 -7 L 3 0 M 0.8 0 L 5.5 0 M 1.4 -0.8 L 3 0" />
            </g>

            <g ref={perchedBodyRef}>
              <g ref={tailRef}>
                <path d="M 6 -9 L 22 4 L 13 -4 L 18 9 L 4 -7 Z" fill="#1c1917" />
              </g>
              <path
                d="M -9 -14 C -10 -20 -5 -24 2 -22 C 9 -20 11 -12 8 -7 C 4 -4 -6 -4 -9 -10 Z"
                fill="#f6eee0"
                stroke="#1c1917"
                strokeWidth="0.9"
              />
              <path
                d="M -3 -22 C 5 -22 10 -15 9 -7 C 10 -3 12 0 13 2 C 8 0 3 -4 0 -9 C -2 -14 -4 -19 -3 -22 Z"
                fill="#1c1917"
              />
              <path
                d="M 2 -17 C 5 -14 7 -9 7 -5"
                fill="none"
                stroke="#574b40"
                strokeWidth="0.8"
                strokeLinecap="round"
              />
              <path d="M -8.5 -16 C -7 -13 -3 -12 -1 -14 C -2 -17 -6 -19 -8.5 -16 Z" fill="#c2410c" />
              <g ref={headRef}>
                <circle cx="-3.5" cy="-22.5" r="5.5" fill="#1c1917" />
                <path d="M -8.5 -21.5 C -6.5 -20 -3.5 -20 -2 -21 C -3 -19 -6.5 -18.5 -8.5 -21.5 Z" fill="#c2410c" />
                <path d="M -8.5 -23.5 L -14 -21.8 L -8.3 -20.8 Z" fill="#1c1917" />
                <circle cx="-5.6" cy="-23.2" r="1.1" fill="#faf4e8" />
                <circle cx="-5.8" cy="-23.2" r="0.55" fill="#1c1917" />
                <line
                  ref={eyelidRef}
                  x1="-7"
                  y1="-23.2"
                  x2="-4.2"
                  y2="-23.2"
                  stroke="#1c1917"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  style={{ opacity: 0 }}
                />
              </g>
            </g>
          </g>
        </svg>
      </div>
    </div>
  )
}
