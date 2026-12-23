import { useEffect, useRef } from 'react'
import type { MutableRefObject } from 'react'
import type { LanyardImpulseFn, LanyardPerchState } from './Lanyard'
import type { BounceCardState } from './BounceCards'
import './SwallowBird.css'

export interface SwallowPerchData extends LanyardPerchState {
  ready: boolean
}

export interface AboutPerchData extends BounceCardState {
  ready: boolean
}

type Props = {
  lanyardPerchRef: MutableRefObject<SwallowPerchData>
  aboutPerchRef: MutableRefObject<AboutPerchData>
  lanyardHostRef: MutableRefObject<HTMLDivElement | null>
  aboutStageRef: MutableRefObject<HTMLDivElement | null>
  impulseRef: MutableRefObject<LanyardImpulseFn | null>
  active: boolean
}

type Target = 'hero' | 'about'
type Phase = 'waiting' | 'approaching' | 'perched' | 'takeoff' | 'away'

type WorldPerch = {
  x: number
  y: number
  angle: number
  scale: number
  speed: number
  grabbed: boolean
  ready: boolean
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

export default function SwallowBird({
  lanyardPerchRef,
  aboutPerchRef,
  lanyardHostRef,
  aboutStageRef,
  impulseRef,
  active,
}: Props) {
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
    const layer = layerRef.current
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
    if (!layer || !bird || !flying || !frontWing || !backWing || !flightLegs || !perched || !perchedBody || !head || !tail || !eyelid) {
      return undefined
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    let target: Target = 'hero'
    let phase: Phase = reducedMotion ? 'perched' : 'waiting'
    let phaseTime = 0
    let globalTime = 0
    let wingPhase = 0
    let settleTimer = 0
    let nextTiltAt = 2.4
    let tiltTarget = 0
    let tiltCurrent = 0
    let nextBlinkAt = 3.2
    let startX = 0
    let startY = 0
    let endX = 0
    let endY = 0
    let cp1X = 0
    let cp1Y = 0
    let cp2X = 0
    let cp2Y = 0
    let approachFromRight = false
    let hasLandedHero = false
    let overlay = false
    let alive = true
    let raf = 0
    let last = performance.now()

    const showFlight = (isFlying: boolean) => {
      flying.style.opacity = isFlying ? '1' : '0'
      perched.style.opacity = isFlying ? '0' : '1'
    }

    const getScrollTarget = (): Target => {
      const stage = aboutStageRef.current
      if (!stage) return 'hero'
      const stageRect = stage.getBoundingClientRect()
      const section = stage.closest('section')
      const top = section ? section.getBoundingClientRect().top : stageRect.top
      return top <= window.innerHeight * 0.62 ? 'about' : 'hero'
    }

    const readWorldPerch = (which: Target): WorldPerch | null => {
      const layerRect = layer.getBoundingClientRect()
      if (which === 'hero') {
        const host = lanyardHostRef.current
        const data = lanyardPerchRef.current
        if (!host || !data.ready) return null
        const hostRect = host.getBoundingClientRect()
        return {
          x: data.x + (hostRect.left - layerRect.left),
          y: data.y + (hostRect.top - layerRect.top),
          angle: data.angle,
          scale: data.scale,
          speed: data.speed,
          grabbed: data.grabbed,
          ready: true,
        }
      }
      const stage = aboutStageRef.current
      const data = aboutPerchRef.current
      if (!stage || !data.ready || !data.visible) return null
      const stageRect = stage.getBoundingClientRect()
      return {
        x: data.x + (stageRect.left - layerRect.left),
        y: data.y + (stageRect.top - layerRect.top),
        angle: data.angle,
        scale: data.scale,
        speed: data.speed,
        grabbed: false,
        ready: true,
      }
    }

    const startApproach = (which: Target, perch: WorldPerch) => {
      const layerRect = layer.getBoundingClientRect()
      const isNarrow = window.innerWidth <= 780
      target = which
      phase = 'approaching'
      phaseTime = 0
      showFlight(true)
      bird.style.opacity = '1'

      if (which === 'hero') {
        // Enter from the actual top-left corner of the viewport in a sweeping S-curve.
        approachFromRight = false
        startX = -layerRect.left - 32
        startY = -layerRect.top - 24
        const spanX = Math.max(260, perch.x - startX)
        cp1X = startX + spanX * 0.28
        cp1Y = perch.y + (isNarrow ? 95 : 185)
        cp2X = perch.x - spanX * (isNarrow ? 0.22 : 0.16)
        cp2Y = perch.y - (isNarrow ? 110 : 165)
      } else {
        // Enter from the actual right edge of the viewport in a graceful curve onto the About card.
        approachFromRight = true
        const viewportRight = window.innerWidth - layerRect.left
        startX = viewportRight + 38
        startY = perch.y - (isNarrow ? 150 : 210)
        const spanX = Math.max(200, startX - perch.x)
        cp1X = startX - spanX * 0.34
        cp1Y = perch.y + (isNarrow ? 70 : 120)
        cp2X = perch.x + spanX * 0.24
        cp2Y = perch.y - (isNarrow ? 105 : 130)
      }
    }

    const startTakeoff = (perch: WorldPerch) => {
      startX = perch.x
      startY = perch.y
      const goRight = Math.random() > 0.35
      endX = perch.x + (goRight ? 360 : -460)
      endY = perch.y - 310
      cp1X = perch.x + (goRight ? 90 : -110)
      cp1Y = perch.y - 170
      cp2X = endX - (goRight ? 100 : -120)
      cp2Y = endY + 90
      phase = 'takeoff'
      phaseTime = 0
      showFlight(true)
      bird.style.opacity = '1'
    }

    const applyFlightWings = (flap: number, flare: number) => {
      const frontAngle = flap * (1 - flare * 0.4) - flare * 38
      const backAngle = -flap * 0.72 * (1 - flare * 0.45) - flare * 24
      frontWing.setAttribute('transform', `rotate(${frontAngle.toFixed(1)} -2 -10)`)
      backWing.setAttribute('transform', `rotate(${backAngle.toFixed(1)} 2 -11)`)
      flightLegs.style.opacity = flare > 0.2 ? String(clamp((flare - 0.2) * 1.6, 0, 1)) : '0'
    }

    const tick = (now: number) => {
      raf = 0
      if (!alive || overlay) return
      const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
      last = now
      globalTime += dt
      phaseTime += dt

      if (!active) {
        bird.style.opacity = '0'
        raf = requestAnimationFrame(tick)
        return
      }

      const desired = getScrollTarget()
      const desiredPerch = readWorldPerch(desired)

      if (reducedMotion) {
        target = desired
        if (!desiredPerch) {
          bird.style.opacity = '0'
        } else {
          showFlight(false)
          bird.style.opacity = '1'
          const deg = (desiredPerch.angle * 180) / Math.PI
          bird.style.transform = `translate3d(${desiredPerch.x.toFixed(1)}px, ${desiredPerch.y.toFixed(1)}px, 0) rotate(${deg.toFixed(2)}deg) scale(${desiredPerch.scale.toFixed(3)})`
        }
        raf = requestAnimationFrame(tick)
        return
      }

      // Immediately fly to the newly visible section's card when the user scrolls between sections.
      if (desired !== target) {
        if (desiredPerch) {
          startApproach(desired, desiredPerch)
        } else {
          target = desired
          phase = 'waiting'
          phaseTime = 0
          bird.style.opacity = '0'
        }
      }

      const p = readWorldPerch(target)
      if (!p) {
        bird.style.opacity = '0'
        raf = requestAnimationFrame(tick)
        return
      }

      if (phase === 'waiting') {
        bird.style.opacity = '0'
        const delay = target === 'hero' && !hasLandedHero ? 1.25 : 0.15
        if (phaseTime >= delay && !p.grabbed) startApproach(target, p)
      } else if (phase === 'approaching') {
        const duration = target === 'hero' ? 2.45 : 1.95
        const rawT = clamp(phaseTime / duration, 0, 1)
        const t = rawT < 0.72 ? easeInOutCubic(rawT / 0.72) * 0.74 : 0.74 + easeOutQuint((rawT - 0.72) / 0.28) * 0.26
        const flare = rawT > 0.74 ? Math.sin(((rawT - 0.74) / 0.26) * Math.PI * 0.65) : 0
        const destX = p.x
        const destY = p.y - flare * 14

        const x = bezier(startX, cp1X, cp2X, destX, t)
        const y = bezier(startY, cp1Y, cp2Y, destY, t)
        const vx = bezierTangent(startX, cp1X, cp2X, destX, t)
        const vy = bezierTangent(startY, cp1Y, cp2Y, destY, t)

        let angleDeg: number
        let scaleX = p.scale
        if (approachFromRight) {
          const travelDeg = clamp((Math.atan2(vy, -vx) * 180) / Math.PI, -46, 46)
          angleDeg = -(travelDeg * (1 - flare) - flare * 20)
          scaleX = -p.scale
        } else {
          const travelDeg = clamp((Math.atan2(vy, vx) * 180) / Math.PI, -46, 46)
          angleDeg = travelDeg * (1 - flare) - flare * 20
        }

        wingPhase += dt * (flare > 0.15 ? 36 : 22)
        applyFlightWings(Math.sin(wingPhase) * 44, flare)

        bird.style.opacity = String(clamp(rawT * 14, 0, 1))
        bird.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${angleDeg.toFixed(2)}deg) scale(${scaleX.toFixed(3)}, ${p.scale.toFixed(3)})`

        if (rawT >= 1) {
          phase = 'perched'
          phaseTime = 0
          settleTimer = 0.28
          showFlight(false)
          if (target === 'hero') {
            hasLandedHero = true
            impulseRef.current?.(-2.9, -0.78)
          }
        }
      } else if (phase === 'perched') {
        const startled = target === 'hero' && phaseTime > 0.65 && (p.speed > 6.8 || (p.grabbed && p.speed > 3.6))
        if (startled) {
          startTakeoff(p)
        } else {
          settleTimer = Math.max(0, settleTimer - dt)
          const settle = settleTimer / 0.28
          const squashY = 1 - Math.sin(settle * Math.PI) * 0.12
          const squashX = 1 + Math.sin(settle * Math.PI) * 0.08
          const breathe = 1 + Math.sin(globalTime * 2.1) * 0.024
          const tailBob = Math.sin(globalTime * 1.9) * 3.2 + clamp(p.speed * 1.6, 0, 8) * Math.sin(globalTime * 9)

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

          const deg = (p.angle * 180) / Math.PI
          bird.style.opacity = '1'
          bird.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${deg.toFixed(2)}deg) scale(${p.scale.toFixed(3)})`
        }
      } else if (phase === 'takeoff') {
        const duration = 1.35
        const t = clamp(phaseTime / duration, 0, 1)
        const easeT = t * t * (3 - 2 * t)
        const x = bezier(startX, cp1X, cp2X, endX, easeT)
        const y = bezier(startY, cp1Y, cp2Y, endY, easeT)
        const vx = bezierTangent(startX, cp1X, cp2X, endX, easeT)
        const vy = bezierTangent(startY, cp1Y, cp2Y, endY, easeT)
        const headingDeg = (Math.atan2(vy, vx) * 180) / Math.PI
        const faceLeft = vx < 0

        wingPhase += dt * 40
        applyFlightWings(Math.sin(wingPhase) * 52, 0.1)

        bird.style.opacity = String(clamp((1 - t) * 2.4, 0, 1))
        bird.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(faceLeft ? headingDeg + 180 : headingDeg).toFixed(2)}deg) scale(${(faceLeft ? -p.scale : p.scale).toFixed(3)}, ${p.scale.toFixed(3)})`

        if (t >= 1) {
          phase = 'away'
          phaseTime = 0
          bird.style.opacity = '0'
        }
      } else if (phase === 'away') {
        bird.style.opacity = '0'
        if (phaseTime >= 2.2 && !p.grabbed && p.speed < 2.2) startApproach(target, p)
      }

      raf = requestAnimationFrame(tick)
    }

    const start = () => {
      if (raf || !alive || overlay || document.hidden) return
      last = performance.now()
      raf = requestAnimationFrame(tick)
    }

    const onVisibility = () => {
      if (!document.hidden) start()
    }
    const onOverlayOpen = () => {
      overlay = true
      cancelAnimationFrame(raf)
      raf = 0
    }
    const onOverlayClose = () => {
      overlay = false
      start()
    }

    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('portfolio:overlay-open', onOverlayOpen)
    window.addEventListener('portfolio:overlay-close', onOverlayClose)
    start()

    return () => {
      alive = false
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('portfolio:overlay-open', onOverlayOpen)
      window.removeEventListener('portfolio:overlay-close', onOverlayClose)
    }
  }, [active, lanyardPerchRef, aboutPerchRef, lanyardHostRef, aboutStageRef, impulseRef])

  return (
    <div ref={layerRef} className="swallow-layer" aria-hidden="true">
      <div ref={birdRef} className="swallow-bird">
        <svg viewBox="-34 -42 68 54" className="swallow-bird__svg">
          {/* Flying swallow — aligned facing right (+X), mirrored via scaleX(-1) when flying left */}
          <g ref={flyingRef} className="swallow-group" style={{ opacity: 0 }}>
            <path
              ref={backWingRef}
              d="M -2 -11 C -6 -22 -14 -28 -25 -29 C -18 -20 -12 -14 -8 -9 Z"
              fill="#312b26"
            />
            <path
              d="M -11 -9 L -30 -16 L -20 -8 L -32 -2 L -10 -4 Z"
              fill="#1c1917"
            />
            <path
              d="M -13 -8 C -9 -14 5 -15 13 -10 C 17 -8 19 -6 17 -4 C 12 -1 2 -1 -8 -4 C -12 -5 -14 -6 -13 -8 Z"
              fill="#1c1917"
            />
            <path
              d="M -8 -4 C 1 -1 11 -2 15 -5 C 12 -2 2 0 -7 -2 Z"
              fill="#f6eee0"
            />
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
              stroke="#3f3730"
              strokeWidth="0.6"
            />
          </g>

          {/* Perched swallow — feet rest right on (0, 0), facing left toward sun/name/cards */}
          <g ref={perchedRef} className="swallow-group" style={{ opacity: 0 }}>
            <ellipse cx="0" cy="0.5" rx="7" ry="1.3" fill="rgba(28, 25, 23, 0.24)" />
            <g stroke="#29221d" strokeWidth="1.35" strokeLinecap="round" fill="none">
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
              <path
                d="M -8.5 -16 C -7 -13 -3 -12 -1 -14 C -2 -17 -6 -19 -8.5 -16 Z"
                fill="#c2410c"
              />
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
