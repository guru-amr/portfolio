import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import SplitFlapText from './SplitFlapText'
import './Intro.css'

const WORDS = ['HELLO EVERYONE', 'LETS START']
const RUN_MS = 8800
const REDUCED_RUN_MS = 3000
const REDUCED_EXIT_MS = 240
const ROLL_FLIPS = 24

// Curtain timing (seconds). The band draws out, opens into a full cover, holds
// just long enough for the home page to mount behind it, then lifts away.
const DRAW_AT = 0
const DRAW_S = 0.55
const COVER_AT = 0.42
const LABEL_IN_AT = 0.18
const LABEL_OUT_AT = 0.92
const LIFT_AT = 1.0
const LIFT_S = 0.6

type IntroProps = {
  onDone: () => void
  onExitStart?: () => void
}

export default function Intro({ onDone, onExitStart }: IntroProps) {
  const [leaving, setLeaving] = useState(false)
  const sheetRef = useRef<HTMLDivElement | null>(null)
  const curtainRef = useRef<HTMLDivElement | null>(null)
  const curtainBgRef = useRef<HTMLDivElement | null>(null)
  const labelRef = useRef<HTMLSpanElement | null>(null)
  const finishedRef = useRef(false)
  const completedRef = useRef(false)
  const revealedRef = useRef(false)
  const sheetHiddenRef = useRef(false)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const endTimerRef = useRef<number | undefined>(undefined)
  const revealTimerRef = useRef<number | undefined>(undefined)
  const sheetTimerRef = useRef<number | undefined>(undefined)
  const doneTimerRef = useRef<number | undefined>(undefined)
  const reducedRef = useRef(false)
  const onDoneRef = useRef(onDone)
  const onExitStartRef = useRef(onExitStart)
  onDoneRef.current = onDone
  onExitStartRef.current = onExitStart

  // Unmount exactly once, no matter which path gets here first (timeline,
  // wall-clock fail-safe, or the reduced-motion branch).
  const complete = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current)
    if (sheetTimerRef.current) window.clearTimeout(sheetTimerRef.current)
    if (doneTimerRef.current) window.clearTimeout(doneTimerRef.current)
    if (endTimerRef.current) window.clearTimeout(endTimerRef.current)
    revealTimerRef.current = undefined
    sheetTimerRef.current = undefined
    doneTimerRef.current = undefined
    endTimerRef.current = undefined
    onDoneRef.current()
  }, [])

  // Mount the home page (and its Lanyard) while the curtain fully covers the
  // viewport, so the heavy WebGL setup is never visible as a stall.
  const revealHome = useCallback(() => {
    if (revealedRef.current) return
    revealedRef.current = true
    if (revealTimerRef.current) {
      window.clearTimeout(revealTimerRef.current)
      revealTimerRef.current = undefined
    }
    onExitStartRef.current?.()
  }, [])

  // Only drop the intro sheet once the curtain is fully opaque; hiding it
  // earlier would flash the home page along the top and bottom edges.
  const hideSheet = useCallback(() => {
    if (sheetHiddenRef.current) return
    sheetHiddenRef.current = true
    if (sheetTimerRef.current) {
      window.clearTimeout(sheetTimerRef.current)
      sheetTimerRef.current = undefined
    }
    const sheet = sheetRef.current
    if (sheet) sheet.style.visibility = 'hidden'
  }, [])

  /**
   * Hand the intro over to the home page with the education section's curtain
   * transition: a thin band draws across the screen, opens into a full cover
   * with a destination title, then lifts away to reveal the page underneath.
   * Only transforms are animated here so the whole exit stays on the
   * compositor and never hitches.
   */
  const finish = useCallback(() => {
    if (finishedRef.current) return
    finishedRef.current = true
    setLeaving(true)

    const curtain = curtainRef.current
    const bg = curtainBgRef.current
    const label = labelRef.current

    if (reducedRef.current) {
      revealHome()
      hideSheet()
      endTimerRef.current = window.setTimeout(complete, REDUCED_EXIT_MS)
      return
    }

    if (!curtain || !bg || !label) {
      hideSheet()
      revealHome()
      complete()
      return
    }

    const tl = gsap.timeline({ onComplete: complete })
    timelineRef.current = tl

    gsap.set(curtain, { display: 'block', yPercent: 0 })
    gsap.set(bg, { scaleY: 0.055, transformOrigin: '50% 50%' })
    gsap.set(label, { yPercent: 110, opacity: 0 })

    tl.to(bg, { scaleY: 1, duration: DRAW_S, ease: 'expo.inOut' }, DRAW_AT)
      .to(
        label,
        { yPercent: 0, opacity: 1, duration: 0.4, ease: 'power3.out' },
        LABEL_IN_AT
      )
      .call(revealHome, undefined, COVER_AT)
      .call(hideSheet, undefined, DRAW_AT + DRAW_S)
      .to(
        label,
        { yPercent: -120, opacity: 0, duration: 0.3, ease: 'power2.in' },
        LABEL_OUT_AT
      )
      .to(curtain, { yPercent: -100, duration: LIFT_S, ease: 'power3.inOut' }, LIFT_AT)
      .set(curtain, { display: 'none' })

    // Wall-clock fail-safes: a background tab clamps requestAnimationFrame, so
    // never let the intro depend on the ticker to reveal or unmount.
    revealTimerRef.current = window.setTimeout(revealHome, (COVER_AT + 0.35) * 1000)
    sheetTimerRef.current = window.setTimeout(hideSheet, (DRAW_AT + DRAW_S + 0.12) * 1000)
    doneTimerRef.current = window.setTimeout(complete, (LIFT_AT + LIFT_S) * 1000 + 2500)
  }, [complete, hideSheet, revealHome])

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
    reducedRef.current = reduced
    const autoTimer = window.setTimeout(finish, reduced ? REDUCED_RUN_MS : RUN_MS)

    return () => {
      window.clearTimeout(autoTimer)
      if (endTimerRef.current) window.clearTimeout(endTimerRef.current)
      if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current)
      if (sheetTimerRef.current) window.clearTimeout(sheetTimerRef.current)
      if (doneTimerRef.current) window.clearTimeout(doneTimerRef.current)
      timelineRef.current?.kill()
    }
  }, [finish])

  return (
    <div
      className={`intro${leaving ? ' is-leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio intro"
    >
      <div ref={sheetRef} className="intro__sheet">
        <div className="intro__stage">
          <SplitFlapText
            words={WORDS}
            loop={false}
            flipDuration={0.09}
            stagger={0.045}
            cycleDelay={1000}
            flipsPerChar={ROLL_FLIPS}
            padTo={14}
            align="center"
            tileStyle="paper"
            tileColor="#efe2c4"
            textColor="#2a1b10"
            tileRadius={3}
            gap="clamp(2px, 0.4vw, 5px)"
            fontSize="clamp(9px, 4.1vw, 47px)"
            className="intro__flap"
            aria-live="polite"
          />
        </div>
      </div>

      <div ref={curtainRef} className="intro__curtain" aria-hidden="true">
        <div ref={curtainBgRef} className="intro__curtain-bg" />
        <div className="intro__curtain-body">
          <span ref={labelRef} className="intro__curtain-label">
            Portfolio
          </span>
        </div>
      </div>
    </div>
  )
}
