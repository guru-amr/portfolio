import { useCallback, useEffect, useRef } from 'react'
import gsap from 'gsap'
import './Intro.css'

const WORDS = [
  'Hello',
  'வணக்கம்',
  'Bonjour',
  'Hola',
  'Ciao',
  'नमस्ते',
  'Olá',
  'やあ',
  '你好',
  '안녕하세요',
  'నమస్కారం',
  'നമസ്കാരം',
  'ನಮಸ್ಕಾರ',
  'নমস্কার',
  'Hallå',
  'Guten tag',
  'مرحبا',
  'Привет',
  'Merhaba',
  'Γεια σου',
  'Cześć',
  'Ahoj',
  'สวัสดี',
  'Xin chào',
  'Halo',
  'שלום',
  'Jambo',
  'Hello',
]

const FIRST_WORD_MS = 260
const STEP_MS = 165
const LAST_HOLD_MS = 280
const WORD_IN_MS = 140
const WORD_OUT_MS = 115
const REDUCED_HOLD_MS = 550
const REDUCED_EXIT_MS = 240
const EXIT_DURATION_S = 1.1
const EXIT_REVEAL_DELAY_S = 0.35
const MID_INDEX = Math.floor(WORDS.length / 2)
const TOTAL_CYCLE_MS = FIRST_WORD_MS + Math.max(0, WORDS.length - 2) * STEP_MS + LAST_HOLD_MS

function prefersReducedMotion() {
  return typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false)
}

type IntroProps = {
  onDone: () => void
  onMidStart?: () => void
  onExitStart?: () => void
}

export default function Intro({ onDone, onMidStart, onExitStart }: IntroProps) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const wordRef = useRef<HTMLParagraphElement | null>(null)
  const slotARef = useRef<HTMLSpanElement | null>(null)
  const slotBRef = useRef<HTMLSpanElement | null>(null)
  const activeSlotRef = useRef<0 | 1>(0)
  const slotAnimsRef = useRef<[Animation | undefined, Animation | undefined]>([undefined, undefined])
  const curveRef = useRef<SVGSVGElement | null>(null)
  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const rafRef = useRef<number | undefined>(undefined)
  const exitTimerRef = useRef<number | undefined>(undefined)
  const revealTimerRef = useRef<number | undefined>(undefined)
  const doneTimerRef = useRef<number | undefined>(undefined)
  const exitedRef = useRef(false)
  const midStartedRef = useRef(false)
  const revealedRef = useRef(false)
  const completedRef = useRef(false)

  const onDoneRef = useRef(onDone)
  const onMidStartRef = useRef(onMidStart)
  const onExitStartRef = useRef(onExitStart)
  onDoneRef.current = onDone
  onMidStartRef.current = onMidStart
  onExitStartRef.current = onExitStart

  const showWord = useCallback((word: string) => {
    const slots = [slotARef.current, slotBRef.current]
    const outIdx = activeSlotRef.current
    const inIdx: 0 | 1 = outIdx === 0 ? 1 : 0
    const outgoing = slots[outIdx]
    const incoming = slots[inIdx]
    if (!outgoing || !incoming) return

    slotAnimsRef.current[outIdx]?.cancel()
    slotAnimsRef.current[inIdx]?.cancel()

    outgoing.classList.remove('is-active')
    outgoing.setAttribute('aria-hidden', 'true')

    incoming.textContent = word
    incoming.classList.add('is-active')
    incoming.removeAttribute('aria-hidden')

    if (typeof incoming.animate === 'function') {
      slotAnimsRef.current[outIdx] = outgoing.animate(
        [
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          { opacity: 0, transform: 'translate3d(0, -5px, 0)' },
        ],
        { duration: WORD_OUT_MS, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
      )
      slotAnimsRef.current[inIdx] = incoming.animate(
        [
          { opacity: 0, transform: 'translate3d(0, 5px, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' },
        ],
        { duration: WORD_IN_MS, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' }
      )
    }

    activeSlotRef.current = inIdx
  }, [])

  const triggerMidStart = useCallback(() => {
    if (midStartedRef.current) return
    midStartedRef.current = true
    onMidStartRef.current?.()
  }, [])

  const triggerReveal = useCallback(() => {
    triggerMidStart()
    if (revealedRef.current) return
    revealedRef.current = true
    if (revealTimerRef.current) {
      window.clearTimeout(revealTimerRef.current)
      revealTimerRef.current = undefined
    }
    onExitStartRef.current?.()
  }, [triggerMidStart])

  const complete = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current)
    if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current)
    if (doneTimerRef.current) window.clearTimeout(doneTimerRef.current)
    rafRef.current = undefined
    exitTimerRef.current = undefined
    revealTimerRef.current = undefined
    doneTimerRef.current = undefined
    triggerReveal()
    onDoneRef.current()
  }, [triggerReveal])

  const startExit = useCallback(() => {
    if (exitedRef.current) return
    exitedRef.current = true
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = undefined
    }
    rootRef.current?.classList.add('is-leaving')

    if (prefersReducedMotion()) {
      triggerReveal()
      doneTimerRef.current = window.setTimeout(complete, REDUCED_EXIT_MS)
      return
    }

    const root = rootRef.current
    const curve = curveRef.current
    const word = wordRef.current
    if (!root || !curve) {
      complete()
      return
    }

    const tl = gsap.timeline({ onComplete: complete })
    timelineRef.current = tl

    tl.to(
      root,
      { yPercent: -100, force3D: true, duration: EXIT_DURATION_S, ease: 'power3.inOut' },
      0
    ).to(
      curve,
      { scaleY: 0, transformOrigin: '50% 0%', force3D: true, duration: EXIT_DURATION_S, ease: 'power3.inOut' },
      0
    ).call(triggerReveal, undefined, EXIT_REVEAL_DELAY_S)

    if (word) {
      tl.to(word, { y: -28, opacity: 0, force3D: true, duration: 0.55, ease: 'power2.out' }, 0)
    }

    // Wall-clock fail-safes in case a background tab throttles requestAnimationFrame.
    revealTimerRef.current = window.setTimeout(triggerReveal, (EXIT_REVEAL_DELAY_S + 0.15) * 1000)
    doneTimerRef.current = window.setTimeout(complete, EXIT_DURATION_S * 1000 + 600)
  }, [complete, triggerReveal])

  useEffect(() => {
    if (prefersReducedMotion()) {
      exitTimerRef.current = window.setTimeout(startExit, REDUCED_HOLD_MS)
      return () => {
        if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current)
        if (doneTimerRef.current) window.clearTimeout(doneTimerRef.current)
      }
    }

    const slotAnims = slotAnimsRef.current
    let currentIndex = 0
    // Start timing on the first rendered frame so initial mount / chunk parse never eats into word 0.
    let startTime = 0

    const step = (now: number) => {
      if (exitedRef.current) return
      if (!startTime) startTime = now

      const elapsed = now - startTime
      const nextIndex =
        elapsed < FIRST_WORD_MS
          ? 0
          : Math.min(WORDS.length - 1, 1 + Math.floor((elapsed - FIRST_WORD_MS) / STEP_MS))

      if (nextIndex !== currentIndex) {
        currentIndex = nextIndex
        showWord(WORDS[nextIndex])
        if (nextIndex >= MID_INDEX) triggerMidStart()
      }

      if (elapsed >= TOTAL_CYCLE_MS) {
        startExit()
        return
      }

      rafRef.current = requestAnimationFrame(step)
    }

    rafRef.current = requestAnimationFrame(step)
    exitTimerRef.current = window.setTimeout(startExit, TOTAL_CYCLE_MS + 400)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current)
      if (revealTimerRef.current) window.clearTimeout(revealTimerRef.current)
      if (doneTimerRef.current) window.clearTimeout(doneTimerRef.current)
      slotAnims[0]?.cancel()
      slotAnims[1]?.cancel()
      timelineRef.current?.kill()
    }
  }, [showWord, startExit, triggerMidStart])

  return (
    <div
      ref={rootRef}
      className="intro"
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio intro"
    >
      <p ref={wordRef} className="intro__word" aria-live="polite">
        <span className="intro__dot" aria-hidden="true" />
        <span className="intro__text-wrap">
          <span ref={slotARef} className="intro__text is-active">{WORDS[0]}</span>
          <span ref={slotBRef} className="intro__text" aria-hidden="true" />
        </span>
      </p>

      <svg
        ref={curveRef}
        className="intro__curve"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path fill="#141517" d="M0 0 L100 0 Q50 200 0 0 Z" />
      </svg>
    </div>
  )
}
