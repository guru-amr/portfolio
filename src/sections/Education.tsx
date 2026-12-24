import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Flag, GraduationCap, X } from 'lucide-react'
import { education } from '../data/education'
import { profile } from '../data/profile'
import './Education.css'

type MapStop = {
  id: string
  x: number
  y: number
  cardPos: 'above-left' | 'below' | 'above' | 'below-end'
  shortLabel: string
  isStart?: boolean
  isEnd?: boolean
}

type Footprint = {
  x: number
  y: number
  angle: number
  frac: number
  side: 1 | -1
}

// Chronological expedition route: Class X (start) → Class XII → Diploma → B.E. (destination).
const TRAIL_PATH =
  'M 185 490 C 260 520, 320 345, 440 380 C 555 415, 590 485, 705 410 C 815 340, 840 235, 960 255'

const MAP_STOPS: ReadonlyArray<MapStop> = [
  { id: 'class-x', x: 185, y: 490, cardPos: 'above-left', shortLabel: 'Start · Class X', isStart: true },
  { id: 'class-xii', x: 440, y: 380, cardPos: 'below', shortLabel: 'Class XII' },
  { id: 'diploma', x: 705, y: 410, cardPos: 'above', shortLabel: 'Diploma' },
  { id: 'be', x: 960, y: 255, cardPos: 'below-end', shortLabel: 'Finish · B.E.', isEnd: true },
]

const DEFAULT_FRACTIONS = [0, 0.31, 0.65, 1]
const FOOTPRINT_COUNT = 34

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

function WaxSealPin({ isEnd, isReached }: { isEnd?: boolean; isReached: boolean }) {
  return (
    <span className={`wax-seal${isReached ? ' is-reached' : ''}`}>
      <svg className="wax-seal__svg" viewBox="0 0 44 44" aria-hidden="true">
        <defs>
          <radialGradient id="wax-grad-active" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#e5602d" />
            <stop offset="52%" stopColor="#b93812" />
            <stop offset="100%" stopColor="#691c07" />
          </radialGradient>
          <radialGradient id="wax-grad-idle" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#8e6c49" />
            <stop offset="58%" stopColor="#5c4128" />
            <stop offset="100%" stopColor="#352313" />
          </radialGradient>
        </defs>
        {/* Organic scalloped wax drip silhouette */}
        <path
          d="M22 2.5 C26.2 1.8, 29.8 4.4, 33 6.2 C36.8 8.2, 40.6 10.6, 40.8 15.2 C41 19, 42.4 22.4, 41 26.2 C39.8 29.6, 39.2 33.8, 35.6 36.2 C32.2 38.4, 29 41.2, 24.8 41.2 C20.8 41.2, 16.4 42.2, 12.8 39.6 C9.6 37.2, 6.2 35.2, 4.6 31.4 C3 27.6, 1.8 23.6, 3 19.6 C4 16.2, 3.8 11.8, 6.8 9.2 C9.8 6.6, 13.4 4.8, 17.2 3.8 Z"
          fill={isReached ? 'url(#wax-grad-active)' : 'url(#wax-grad-idle)'}
          stroke={isReached ? '#581605' : '#2a1b0e'}
          strokeWidth="1.2"
        />
        {/* Embossed inner wax ring */}
        <circle
          cx="22"
          cy="22"
          r="13.5"
          fill="none"
          stroke={isReached ? 'rgba(255, 224, 196, 0.55)' : 'rgba(244, 226, 196, 0.32)'}
          strokeWidth="1.2"
        />
        <circle
          cx="22"
          cy="22"
          r="11.5"
          fill="none"
          stroke="rgba(35, 12, 4, 0.32)"
          strokeWidth="0.9"
        />
      </svg>
      <span className="wax-seal__icon">
        {isEnd ? <Flag size={13} /> : <GraduationCap size={13} />}
      </span>
    </span>
  )
}

export default function Education() {
  // Reverse data so the journey walks chronologically: Class X → Class XII → Diploma → B.E.
  const ordered = useMemo(() => [...education].reverse(), [])
  const trailRef = useRef<SVGPathElement>(null)
  const boyRef = useRef<HTMLDivElement>(null)
  const rafRef = useRef<number>(0)
  const progressRef = useRef<number>(prefersReducedMotion() ? 1 : 0)
  const maxDrawnRef = useRef<number>(prefersReducedMotion() ? 1 : 0)
  const fractionsRef = useRef<number[]>(DEFAULT_FRACTIONS)

  const [footprints, setFootprints] = useState<Footprint[]>([])
  const [drawProgress, setDrawProgress] = useState(() => (prefersReducedMotion() ? 1 : 0))
  const [activeStop, setActiveStop] = useState(() => (prefersReducedMotion() ? ordered.length - 1 : 0))
  const [expandedStop, setExpandedStop] = useState<number | null>(() =>
    prefersReducedMotion() ? ordered.length - 1 : null
  )
  const [reachedCount, setReachedCount] = useState(() => (prefersReducedMotion() ? ordered.length : 1))
  const [boyState, setBoyState] = useState<'walking' | 'idle' | 'arrived'>(() =>
    prefersReducedMotion() ? 'arrived' : 'idle'
  )

  const placeBoy = useCallback((t: number, facingRightRef?: { current: boolean }) => {
    const path = trailRef.current
    const boy = boyRef.current
    if (!path || !boy) return
    const total = path.getTotalLength()
    const dist = Math.max(0, Math.min(total, total * t))
    const pt = path.getPointAtLength(dist)
    const ahead = path.getPointAtLength(Math.min(total, dist + 3))
    const behind = path.getPointAtLength(Math.max(0, dist - 3))
    const dx = ahead.x - behind.x
    const dy = ahead.y - behind.y
    const facingRight = Math.abs(dx) > 0.05 ? dx >= 0 : (facingRightRef?.current ?? true)
    if (facingRightRef) facingRightRef.current = facingRight
    const rawSlope = (Math.atan2(dy, Math.abs(dx) || 1) * 180) / Math.PI
    const slope = Math.max(-11, Math.min(11, rawSlope))

    // Anchor both boots firmly onto the exact trail coordinate.
    boy.style.left = `${(pt.x / 1200) * 100}%`
    boy.style.top = `${(pt.y / 660) * 100}%`
    boy.style.transform = `translate(-50%, -94%) rotate(${facingRight ? slope * 0.35 : -slope * 0.35}deg) scaleX(${facingRight ? 1 : -1})`
  }, [])

  // Measure closest path fraction for each stop pin and generate stamped bootprints along the route.
  const measureTrail = useCallback(() => {
    const path = trailRef.current
    if (!path) return DEFAULT_FRACTIONS
    const total = path.getTotalLength()
    const samples = 260
    const next = MAP_STOPS.map((stop, idx) => {
      if (idx === 0) return 0
      if (idx === MAP_STOPS.length - 1) return 1
      let bestDist = Infinity
      let bestFrac = DEFAULT_FRACTIONS[idx]
      for (let i = 0; i <= samples; i++) {
        const frac = i / samples
        const pt = path.getPointAtLength(total * frac)
        const d = Math.hypot(pt.x - stop.x, pt.y - stop.y)
        if (d < bestDist) {
          bestDist = d
          bestFrac = frac
        }
      }
      return bestFrac
    })
    fractionsRef.current = next

    const prints: Footprint[] = []
    for (let i = 1; i < FOOTPRINT_COUNT; i++) {
      const frac = i / FOOTPRINT_COUNT
      const dist = total * frac
      const pt = path.getPointAtLength(dist)
      const ahead = path.getPointAtLength(Math.min(total, dist + 2))
      const angle = (Math.atan2(ahead.y - pt.y, ahead.x - pt.x) * 180) / Math.PI
      const side: 1 | -1 = i % 2 === 0 ? 1 : -1
      const perpX = -Math.sin((angle * Math.PI) / 180) * side * 3.4
      const perpY = Math.cos((angle * Math.PI) / 180) * side * 3.4
      prints.push({ x: pt.x + perpX, y: pt.y + perpY, angle, frac, side })
    }
    setFootprints(prints)
    return next
  }, [])

  const startJourney = useCallback(
    (startDelayMs = 0) => {
      cancelAnimationFrame(rafRef.current)
      const fracs = measureTrail()
      const facing = { current: true }

      if (prefersReducedMotion()) {
        progressRef.current = 1
        maxDrawnRef.current = 1
        setDrawProgress(1)
        setReachedCount(ordered.length)
        setActiveStop(ordered.length - 1)
        setExpandedStop(ordered.length - 1)
        setBoyState('arrived')
        placeBoy(1, facing)
        return
      }

      progressRef.current = 0
      maxDrawnRef.current = 0
      setDrawProgress(0)
      setReachedCount(1)
      setActiveStop(0)
      setExpandedStop(0)
      setBoyState('idle')
      placeBoy(0, facing)

      // Walk leg-by-leg, automatically opening each milestone box upon arrival.
      const legDuration = 1.65
      const pauseDuration = 1.25
      let legIndex = 0
      let legElapsed = 0
      let pausing = startDelayMs > 0
      let pauseLeft = Math.max(0, startDelayMs / 1000)
      let last = performance.now()

      const step = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
        last = now

        if (pausing) {
          pauseLeft -= dt
          if (pauseLeft <= 0) {
            pausing = false
            setExpandedStop(null)
            setBoyState('walking')
          }
          rafRef.current = requestAnimationFrame(step)
          return
        }

        const fromFrac = fracs[legIndex]
        const toFrac = fracs[legIndex + 1]
        legElapsed += dt
        const raw = Math.min(1, legElapsed / legDuration)
        const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2
        const t = fromFrac + (toFrac - fromFrac) * eased
        progressRef.current = t
        if (t > maxDrawnRef.current) maxDrawnRef.current = t
        setDrawProgress(maxDrawnRef.current)
        placeBoy(t, facing)

        if (raw >= 1) {
          const nextStop = legIndex + 1
          setReachedCount(prev => Math.max(prev, nextStop + 1))
          setActiveStop(nextStop)
          setExpandedStop(nextStop)
          legIndex++
          legElapsed = 0

          if (legIndex >= fracs.length - 1) {
            setBoyState('arrived')
            return
          }
          pausing = true
          pauseLeft = pauseDuration
          setBoyState('idle')
        }

        rafRef.current = requestAnimationFrame(step)
      }

      rafRef.current = requestAnimationFrame(step)
    },
    [measureTrail, ordered.length, placeBoy]
  )

  const walkToStop = useCallback(
    (targetIdx: number) => {
      cancelAnimationFrame(rafRef.current)
      const fracs = fractionsRef.current
      const targetFrac = fracs[targetIdx] ?? 0
      const startFrac = progressRef.current
      const facing = { current: targetFrac >= startFrac }

      if (prefersReducedMotion() || Math.abs(targetFrac - startFrac) < 0.004) {
        progressRef.current = targetFrac
        maxDrawnRef.current = Math.max(maxDrawnRef.current, targetFrac)
        setDrawProgress(maxDrawnRef.current)
        setActiveStop(targetIdx)
        setExpandedStop(targetIdx)
        setReachedCount(prev => Math.max(prev, targetIdx + 1))
        setBoyState(targetIdx === ordered.length - 1 ? 'arrived' : 'idle')
        placeBoy(targetFrac, facing)
        return
      }

      setExpandedStop(null)
      setBoyState('walking')
      const duration = Math.max(0.6, Math.abs(targetFrac - startFrac) * 2.5)
      let elapsed = 0
      let last = performance.now()

      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000))
        last = now
        elapsed += dt
        const raw = Math.min(1, elapsed / duration)
        const eased = raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2
        const t = startFrac + (targetFrac - startFrac) * eased
        progressRef.current = t
        if (t > maxDrawnRef.current) maxDrawnRef.current = t
        setDrawProgress(maxDrawnRef.current)
        placeBoy(t, facing)

        if (raw >= 1) {
          setActiveStop(targetIdx)
          setExpandedStop(targetIdx)
          setReachedCount(prev => Math.max(prev, targetIdx + 1))
          setBoyState(targetIdx === ordered.length - 1 ? 'arrived' : 'idle')
          return
        }
        rafRef.current = requestAnimationFrame(tick)
      }

      rafRef.current = requestAnimationFrame(tick)
    },
    [ordered.length, placeBoy]
  )

  const handleSelectStop = useCallback(
    (idx: number) => {
      if (expandedStop === idx && activeStop === idx) {
        setExpandedStop(null)
        return
      }
      walkToStop(idx)
    },
    [activeStop, expandedStop, walkToStop]
  )

  useEffect(() => {
    // Wait for the SectionPage boat veil to peel away (~1.8 s) before beginning the trek.
    startJourney(1850)
    return () => cancelAnimationFrame(rafRef.current)
  }, [startJourney])

  return (
    <section id="education" className="education edu-map-page">
      {/* Desktop / Tablet vintage interactive atlas */}
      <div className="edu-map-stage">
        <div className="edu-map-surface">
          <img
            className="edu-map-bg"
            src="/images/education-map-bg.jpg"
            alt=""
            draggable={false}
          />

          {/* Living atlas atmosphere: drifting golden-hour cloud shadows */}
          <div className="edu-map-clouds" aria-hidden="true" />
          <div className="edu-map-grain" aria-hidden="true" />
          <div className="edu-map-vignette" aria-hidden="true" />

          {/* Live oscillating brass compass needle aligned over the engraved compass rose */}
          <div className="edu-map-compass-needle" aria-hidden="true">
            <svg viewBox="0 0 60 60">
              <g className="edu-map-needle-spin">
                <polygon points="30,6 34.2,30 30,27 25.8,30" fill="#b93812" stroke="#5a1906" strokeWidth="0.6" />
                <polygon points="30,54 34.2,30 30,33 25.8,30" fill="#4f3720" stroke="#24170c" strokeWidth="0.6" />
                <circle cx="30" cy="30" r="3" fill="#d9b475" stroke="#3c2612" strokeWidth="1" />
              </g>
            </svg>
          </div>

          {/* Distant sumi-e bird pair gliding softly across the bay */}
          <svg className="edu-map-birds" viewBox="0 0 80 30" aria-hidden="true">
            <path d="M 10 18 Q 16 10, 22 16 Q 28 10, 34 18" fill="none" stroke="#4d351e" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M 46 12 Q 51 6, 56 11 Q 61 6, 66 12" fill="none" stroke="#5e4328" strokeWidth="1.3" strokeLinecap="round" />
          </svg>

          <svg
            className="edu-map-svg"
            viewBox="0 0 1200 660"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            {/* Faint hand-penciled future route */}
            <path
              d={TRAIL_PATH}
              className="edu-map-trail-ghost"
              pathLength={1}
            />
            {/* Soft ink bleed halo under active walked path */}
            <path
              d={TRAIL_PATH}
              className="edu-map-trail-bleed"
              pathLength={1}
              style={{
                strokeDasharray: 1,
                strokeDashoffset: 1 - drawProgress,
              }}
            />
            {/* Hand-drawn sepia-vermilion walked fountain-pen line */}
            <path
              ref={trailRef}
              d={TRAIL_PATH}
              className="edu-map-trail-active"
              pathLength={1}
              style={{
                strokeDasharray: 1,
                strokeDashoffset: 1 - drawProgress,
              }}
            />

            {/* Stamped sepia bootprints left behind the walking explorer */}
            {footprints.map((fp, i) => (
              <ellipse
                key={i}
                cx={fp.x}
                cy={fp.y}
                rx="3.4"
                ry="1.8"
                transform={`rotate(${fp.angle.toFixed(1)} ${fp.x.toFixed(1)} ${fp.y.toFixed(1)})`}
                className={`edu-map-footprint${drawProgress >= fp.frac ? ' is-stamped' : ''}`}
              />
            ))}

            {/* Origin cartographic survey ring */}
            <g transform="translate(185 490)">
              <circle r="18" fill="none" stroke="#5b3f24" strokeWidth="1.1" strokeDasharray="3 4" opacity="0.7" />
              <circle r="24" fill="none" stroke="#5b3f24" strokeWidth="0.7" opacity="0.35" />
            </g>

            {/* Fluttering crimson expedition pennant at the Bachelor of Engineering destination */}
            <g transform="translate(960 255)">
              <line x1="0" y1="0" x2="0" y2="-52" stroke="#2d1c0e" strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="0" cy="-53" r="2.8" fill="#d9a85b" stroke="#4f3314" strokeWidth="0.8" />
              <path
                className="edu-map-flag-cloth"
                d="M 1 -50 Q 16 -55, 34 -47 Q 22 -41, 32 -34 Q 14 -35, 1 -32 Z"
                fill="#c23c14"
                stroke="#641905"
                strokeWidth="1"
              />
            </g>
          </svg>

          {/* Hand-painted 2-frame walking explorer sprite gliding along the exact route */}
          <div ref={boyRef} className={`edu-map-boy is-${boyState}`} aria-hidden="true">
            <span className="edu-map-boy-shadow" />
            <span className="edu-map-dust edu-map-dust--1" />
            <span className="edu-map-dust edu-map-dust--2" />
            <span className="edu-map-dust edu-map-dust--3" />
            <div className="edu-map-boy-sprite" />
          </div>

          {/* 4 wax-sealed milestones & aged vellum field-note cards */}
          {ordered.map((entry, idx) => {
            const stop = MAP_STOPS[idx]
            const isReached = idx < reachedCount
            const isActive = idx === activeStop
            const isExpanded = expandedStop === idx
            return (
              <div
                key={entry.title}
                className={`edu-map-stop edu-map-stop--${stop.cardPos}${isReached ? ' is-reached' : ''}${isActive ? ' is-active' : ''}${isExpanded ? ' is-expanded' : ''}`}
                style={{
                  left: `${(stop.x / 1200) * 100}%`,
                  top: `${(stop.y / 660) * 100}%`,
                }}
              >
                <button
                  type="button"
                  className="edu-map-pin"
                  onClick={() => handleSelectStop(idx)}
                  aria-label={`Walk to ${entry.title}`}
                  aria-expanded={isExpanded}
                >
                  <WaxSealPin isEnd={stop.isEnd} isReached={isReached} />
                </button>

                <button
                  type="button"
                  className="edu-map-label"
                  onClick={() => handleSelectStop(idx)}
                  aria-expanded={isExpanded}
                >
                  {entry.title}
                </button>

                {isExpanded && (
                  <article className={`edu-map-card${stop.isEnd ? ' edu-map-card--dest' : ''}`}>
                    <span className="edu-map-tack" aria-hidden="true" />
                    <button
                      type="button"
                      className="edu-map-card__close"
                      onClick={() => setExpandedStop(null)}
                      aria-label={`Close ${entry.title} details`}
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                    <div className="edu-map-card__meta">
                      <span className="edu-map-card__stop">{stop.shortLabel}</span>
                      <span className={`edu-map-card__score${stop.isEnd ? ' is-current' : ''}`}>
                        {entry.score}
                      </span>
                    </div>
                    {entry.field && <p className="edu-map-card__field">{entry.field}</p>}
                    <p className="edu-map-card__school">{entry.school}</p>
                    {stop.isEnd && (
                      <p className="edu-map-card__cgpa">
                        CGPA {profile.cgpa} through Semester {profile.semester}
                      </p>
                    )}
                  </article>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Mobile vertical parchment journey */}
      <ol className="edu-map-mobile">
        <li className="edu-map-mobile__hero" aria-hidden="true">
          <img src="/images/trekking-boy.png" alt="" draggable={false} decoding="async" />
          <span>Class X → Bachelor of Engineering</span>
        </li>
        {ordered.map((entry, idx) => {
          const stop = MAP_STOPS[idx]
          const isExpanded = expandedStop === idx
          return (
            <li key={entry.title} className="edu-map-mobile__item">
              <div className="edu-map-mobile__node" aria-hidden="true">
                <WaxSealPin isEnd={stop.isEnd} isReached />
              </div>
              <div className="edu-map-mobile__body">
                <button
                  type="button"
                  className="edu-map-label edu-map-label--mobile"
                  onClick={() => setExpandedStop(prev => (prev === idx ? null : idx))}
                  aria-expanded={isExpanded}
                >
                  {entry.title}
                </button>

                {isExpanded && (
                  <article className={`edu-map-card${stop.isEnd ? ' edu-map-card--dest' : ''}`}>
                    <div className="edu-map-card__meta">
                      <span className="edu-map-card__stop">{stop.shortLabel}</span>
                      <span className={`edu-map-card__score${stop.isEnd ? ' is-current' : ''}`}>
                        {entry.score}
                      </span>
                    </div>
                    {entry.field && <p className="edu-map-card__field">{entry.field}</p>}
                    <p className="edu-map-card__school">{entry.school}</p>
                    {stop.isEnd && (
                      <p className="edu-map-card__cgpa">
                        CGPA {profile.cgpa} through Semester {profile.semester}
                      </p>
                    )}
                  </article>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
