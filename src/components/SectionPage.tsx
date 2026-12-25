import { useCallback, useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import type { ReactNode } from 'react'
import SectionSwallow from './SectionSwallow'
import './SectionPage.css'

export type SectionTransition =
  | 'rise'
  | 'curtain'
  | 'wave'
  | 'dissolve'
  | 'ink'
  | 'corner'
  | 'iris'
  | 'boat'

type Props = {
  transition: SectionTransition
  inkOrigin?: string
  sectionId?: string
  title: string
  subtitle?: string
  showHeading?: boolean
  onClosed: () => void
  children: ReactNode
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

const SHARK_PACK: ReadonlyArray<{
  key: string
  src: string
  className: string
  delay: number
  duration: number
  yAmp: number
  tilt: number
  baseOpacity: number
  submerge?: boolean
}> = [
  { key: 'lead', src: '/images/sumi-shark-lead.png', className: 'section-page__shark--lead', delay: 0.58, duration: 1.62, yAmp: 7.5, tilt: -3.1, baseOpacity: 1 },
  { key: 'lower', src: '/images/sumi-shark-flank.png', className: 'section-page__shark--lower', delay: 0.72, duration: 1.66, yAmp: 9, tilt: -3.6, baseOpacity: 1, submerge: true },
  { key: 'upper', src: '/images/sumi-shark-flank.png', className: 'section-page__shark--upper', delay: 0.84, duration: 1.68, yAmp: 5.5, tilt: -2.3, baseOpacity: 0.9 },
  { key: 'rear', src: '/images/sumi-shark-lead.png', className: 'section-page__shark--rear', delay: 1.0, duration: 1.72, yAmp: 6, tilt: -2.6, baseOpacity: 0.88 },
  { key: 'far', src: '/images/sumi-shark-flank.png', className: 'section-page__shark--far', delay: 1.18, duration: 1.76, yAmp: 4, tilt: -1.8, baseOpacity: 0.74 }
]

export default function SectionPage({ transition, inkOrigin = '50% 50%', sectionId, title, subtitle, showHeading = true, onClosed, children }: Props) {
  const pageRef = useRef<HTMLDivElement>(null)
  const innerRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const veilRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const waveRef = useRef<SVGPathElement>(null)
  const alphaRef = useRef<SVGFEFuncAElement>(null)
  const wipeRef = useRef<HTMLDivElement>(null)
  const boatRef = useRef<HTMLDivElement>(null)
  const hullRef = useRef<HTMLDivElement>(null)
  const contactRef = useRef<HTMLDivElement>(null)
  const lanternRef = useRef<HTMLSpanElement>(null)
  const reflectionRef = useRef<HTMLDivElement>(null)
  const sharkRefs = useRef<(HTMLDivElement | null)[]>([])

  const timelineRef = useRef<gsap.core.Timeline | null>(null)
  const settleTimerRef = useRef<number | undefined>(undefined)
  const closeTimerRef = useRef<number | undefined>(undefined)
  const closingRef = useRef(false)
  const closedRef = useRef(false)
  const historyBackedRef = useRef(false)
  const onClosedRef = useRef(onClosed)
  onClosedRef.current = onClosed

  const inkDrop = `circle(0vmax at ${inkOrigin})`
  const inkCover = `circle(150vmax at ${inkOrigin})`

  const finish = useCallback(() => {
    if (closedRef.current) return
    closedRef.current = true
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current)
      closeTimerRef.current = undefined
    }
    onClosedRef.current()
  }, [])

  /* ------------------------------------------------------------------ intro */
  useLayoutEffect(() => {
    const page = pageRef.current
    const inner = innerRef.current
    const scroll = scrollRef.current
    if (!page || !inner || !scroll || prefersReducedMotion()) return undefined

    timelineRef.current?.kill()
    if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current)

    const bar = page.querySelector('.section-page__bar')
    const veil = veilRef.current
    const label = labelRef.current
    const wave = waveRef.current
    const alpha = alphaRef.current
    const wipe = wipeRef.current
    const boat = boatRef.current
    const hull = hullRef.current
    const contact = contactRef.current
    const lantern = lanternRef.current
    const reflection = reflectionRef.current

    const tl = gsap.timeline()
    timelineRef.current = tl

    // Guarantee the page ends up usable even if the timeline is interrupted
    // (tab switch, throttled ticker, hot reload): stop it and force the
    // finished state rather than leaving the page clipped or veiled.
    const settle = () => {
      if (closingRef.current) return
      if (settleTimerRef.current) {
        window.clearTimeout(settleTimerRef.current)
        settleTimerRef.current = undefined
      }
      if (tl.progress() < 1) tl.kill()
      gsap.set(page, { clipPath: 'none', opacity: 1, scale: 1, x: 0, y: 0 })
      gsap.set(inner, { autoAlpha: 1 })
      gsap.set(scroll, { y: 0, opacity: 1 })
      if (bar) gsap.set(bar, { y: 0, opacity: 1 })
      if (veil) gsap.set(veil, { display: 'none' })
      if (wipe) gsap.set(wipe, { display: 'none' })
      if (boat) gsap.set(boat, { display: 'none' })
      sharkRefs.current.forEach(el => {
        if (el) gsap.set(el, { display: 'none' })
      })
      if (transition === 'ink' && !inner.contains(document.activeElement)) {
        scroll.focus({ preventScroll: true })
      }
    }

    tl.eventCallback('onComplete', settle)

    const reveal = (at: number) => {
      if (bar) {
        tl.fromTo(
          bar,
          { y: -18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' },
          at
        )
      }
      tl.fromTo(
        scroll,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.62, ease: 'power2.out' },
        at + 0.06
      )
    }

    switch (transition) {
      /* Codrops #1 — scale + clip reveal (cielrose.tv). */
      case 'rise': {
        gsap.set(inner, { opacity: 1 })
        gsap.set(page, {
          clipPath: 'inset(100% 0% 0% 0%)',
          scale: 0.62,
          opacity: 0.55,
          transformOrigin: '50% 100%'
        })
        tl.to(page, {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          opacity: 1,
          duration: 0.95,
          ease: 'power3.inOut'
        })
        reveal(0.5)
        break
      }

      /* Codrops #4 — vertical curtain with destination title (bloomparis.tv). */
      case 'curtain': {
        gsap.set(inner, { opacity: 0 })
        gsap.set(veil, {
          display: 'block',
          clipPath: 'polygon(0% 47%, 0% 47%, 0% 53%, 0% 53%)'
        })
        gsap.set(label, { yPercent: 110, opacity: 0 })
        tl.to(veil, {
          clipPath: 'polygon(0% 47%, 100% 47%, 100% 53%, 0% 53%)',
          duration: 0.5,
          ease: 'expo.inOut'
        })
          .to(
            label,
            { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out' },
            '-=0.2'
          )
          .to(veil, {
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
            duration: 0.7,
            ease: 'expo.inOut'
          })
          .call(() => gsap.set(inner, { opacity: 1 }), undefined, '-=0.3')
          .to(
            label,
            { yPercent: -120, opacity: 0, duration: 0.42, ease: 'power2.in' },
            '-=0.2'
          )
          .to(
            veil,
            {
              clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
              duration: 0.7,
              ease: 'power3.inOut'
            },
            '-=0.12'
          )
        reveal(1.05)
        tl.set(veil, { display: 'none' })
        break
      }

      /* Codrops #3 — SVG wave morph (faint-film.com style, codePen reference). */
      case 'wave': {
        gsap.set(inner, { opacity: 0 })
        gsap.set(veil, { display: 'block' })
        gsap.set(wave, { attr: { d: 'M 0 100 V 100 Q 50 100 100 100 V 100 z' } })
        tl.to(wave, {
          attr: { d: 'M 0 100 V 50 Q 50 0 100 50 V 100 z' },
          duration: 0.55,
          ease: 'sine.in'
        })
          .to(wave, {
            attr: { d: 'M 0 100 V 0 Q 50 0 100 0 V 100 z' },
            duration: 0.55,
            ease: 'sine.inOut'
          })
          .call(() => gsap.set(inner, { opacity: 1 }))
          .to(wave, {
            attr: { d: 'M 0 0 V 50 Q 50 0 100 50 V 0 z' },
            duration: 0.55,
            ease: 'sine.inOut'
          })
          .to(
            wave,
            {
              attr: { d: 'M 0 0 V 0 Q 50 0 100 0 V 0 z' },
              duration: 0.55,
              ease: 'sine.inOut'
            },
            '-=0.02'
          )
        reveal(1.15)
        tl.set(veil, { display: 'none' })
        break
      }

      /* Codrops #2 — threshold-noise dissolve (faint-film.com WebGL shader). */
      case 'dissolve': {
        gsap.set(inner, { opacity: 0 })
        gsap.set(veil, { display: 'block' })
        gsap.set(alpha, { attr: { intercept: -44 } })
        tl.to(alpha, {
          attr: { intercept: 4 },
          duration: 0.85,
          ease: 'power2.inOut'
        })
          .call(() => gsap.set(inner, { opacity: 1 }))
          .to(
            alpha,
            { attr: { intercept: -44 }, duration: 0.85, ease: 'power2.inOut' },
            '+=0.08'
          )
        reveal(1.25)
        tl.set(veil, { display: 'none' })
        break
      }

      case 'ink': {
        gsap.set(inner, { autoAlpha: 0 })
        gsap.set(veil, { display: 'block', clipPath: inkDrop })
        gsap.set(label, { opacity: 0, scale: 0.92 })

        // Swap the content under the ink once it covers the viewport.
        tl.to(veil, { clipPath: inkCover, duration: 0.65, ease: 'power3.inOut' })
          .set(inner, { autoAlpha: 1 })
          .to(label, { opacity: 1, scale: 1, duration: 0.25, ease: 'power2.out' })
          .to(label, { opacity: 0, duration: 0.16, ease: 'power2.in' }, '+=0.12')
          .to(veil, { clipPath: inkDrop, duration: 0.6, ease: 'power3.inOut' }, '-=0.06')
        break
      }

      /* Codrops #6 — banded polygon reveal + inner wipe (leandra-isler.ch). */
      case 'corner': {
        gsap.set(inner, { opacity: 1 })
        gsap.set(page, {
          clipPath: 'polygon(15% 75%, 85% 75%, 85% 75%, 15% 75%)',
          transformOrigin: '50% 100%'
        })
        gsap.set(veil, { display: 'block' })
        gsap.set(wipe, { display: 'block', clipPath: 'inset(0 0 0% 0)' })
        tl.to(page, {
          clipPath: 'polygon(0% 100%, 100% 100%, 100% 0%, 0% 0%)',
          duration: 1.05,
          ease: 'power3.inOut'
        })
          .to(
            wipe,
            { clipPath: 'inset(0 0 100% 0)', duration: 0.85, ease: 'power3.inOut' },
            '-=0.4'
          )
        reveal(0.75)
        tl.set(wipe, { display: 'none' })
        break
      }

      /* Radial iris reveal — direct contact card. */
      case 'iris': {
        gsap.set(inner, { opacity: 1 })
        gsap.set(page, {
          clipPath: 'circle(0% at 50% 62%)',
          transformOrigin: '50% 62%'
        })
        tl.to(page, {
          clipPath: 'circle(150% at 50% 62%)',
          duration: 1,
          ease: 'power3.inOut'
        })
        reveal(0.55)
        break
      }

      /* Sumi-e wooden riverboat sailing left → right to unveil each section. */
      case 'boat': {
        const vw = window.innerWidth
        const bw = boat?.offsetWidth || Math.min(440, Math.max(270, vw * 0.34))
        const startX = -bw - 40
        const endX = vw + 120
        // Keep the real section content fully visible underneath so peeling the veil never exposes a blank white page.
        gsap.set(inner, { opacity: 1 })
        gsap.set(scroll, { y: 0, opacity: 1 })
        if (bar) gsap.set(bar, { y: 0, opacity: 1 })
        gsap.set(veil, {
          display: 'block',
          opacity: 1,
          clipPath: 'inset(0% 0% 0% 0%)'
        })
        gsap.set(label, { y: 14, opacity: 0 })
        if (boat) {
          gsap.set(boat, {
            display: 'block',
            x: startX,
            y: 0,
            rotation: 0,
            force3D: true
          })
        }
        if (hull) {
          gsap.set(hull, { x: 0, y: 0, rotation: 0, force3D: true })
        }
        if (contact) {
          gsap.set(contact, { scaleX: 1, opacity: 0.9 })
        }
        if (lantern) {
          gsap.set(lantern, { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 1, opacity: 0.85 })
        }
        tl.to(label, { y: 0, opacity: 1, duration: 0.32, ease: 'power3.out' }, 0.06)
        if (boat) {
          tl.to(
            boat,
            { x: endX, duration: 2.04, ease: 'none', force3D: true },
            0.1
          )
        }
        // Boat starts with calm river strokes, then rows frantically as the pack closes in.
        if (hull) {
          tl.to(
            hull,
            {
              keyframes: [
                { x: 7, y: -5.5, rotation: -2.2, duration: 0.26, ease: 'power2.out' },
                { x: -2.5, y: 4, rotation: 1.6, duration: 0.26, ease: 'sine.inOut' },
                { x: 8, y: -6.5, rotation: -2.5, duration: 0.24, ease: 'power2.out' },
                { x: -3, y: 4.8, rotation: 1.9, duration: 0.22, ease: 'sine.inOut' },
                { x: 10.5, y: -8, rotation: -3.1, duration: 0.2, ease: 'power2.out' },
                { x: -3.5, y: 5.5, rotation: 2.2, duration: 0.19, ease: 'sine.inOut' },
                { x: 12, y: -9, rotation: -3.5, duration: 0.18, ease: 'power2.out' },
                { x: -3.8, y: 6.2, rotation: 2.45, duration: 0.17, ease: 'sine.inOut' },
                { x: 13.5, y: -9.5, rotation: -3.7, duration: 0.16, ease: 'power2.out' },
                { x: 2, y: -1, rotation: -0.6, duration: 0.16, ease: 'sine.out' }
              ],
              force3D: true
            },
            0.1
          )
        }
        if (contact) {
          tl.to(
            contact,
            {
              keyframes: [
                { scaleX: 0.94, opacity: 0.64, duration: 0.26, ease: 'power2.out' },
                { scaleX: 1.07, opacity: 0.96, duration: 0.26, ease: 'sine.inOut' },
                { scaleX: 0.92, opacity: 0.58, duration: 0.24, ease: 'power2.out' },
                { scaleX: 1.09, opacity: 1, duration: 0.22, ease: 'sine.inOut' },
                { scaleX: 0.9, opacity: 0.52, duration: 0.2, ease: 'power2.out' },
                { scaleX: 1.11, opacity: 1, duration: 0.19, ease: 'sine.inOut' },
                { scaleX: 0.88, opacity: 0.48, duration: 0.18, ease: 'power2.out' },
                { scaleX: 1.12, opacity: 1, duration: 0.17, ease: 'sine.inOut' },
                { scaleX: 0.87, opacity: 0.46, duration: 0.16, ease: 'power2.out' },
                { scaleX: 1.02, opacity: 0.84, duration: 0.16, ease: 'sine.out' }
              ]
            },
            0.1
          )
        }
        if (lantern) {
          tl.to(
            lantern,
            {
              keyframes: [
                { x: -3, y: 0.8, opacity: 0.94, scale: 1.06, duration: 0.26, ease: 'sine.inOut' },
                { x: 2.2, y: -0.8, opacity: 0.74, scale: 0.94, duration: 0.26, ease: 'sine.inOut' },
                { x: -3.8, y: 1.1, opacity: 1, scale: 1.11, duration: 0.24, ease: 'sine.inOut' },
                { x: 2.6, y: -1, opacity: 0.72, scale: 0.93, duration: 0.22, ease: 'sine.inOut' },
                { x: -5, y: 1.4, opacity: 1, scale: 1.16, duration: 0.2, ease: 'sine.inOut' },
                { x: 2.5, y: -1, opacity: 0.68, scale: 0.91, duration: 0.19, ease: 'sine.inOut' },
                { x: -6.2, y: 1.6, opacity: 1, scale: 1.18, duration: 0.18, ease: 'sine.inOut' },
                { x: 2.8, y: -1.1, opacity: 0.66, scale: 0.9, duration: 0.17, ease: 'sine.inOut' },
                { x: -7, y: 1.8, opacity: 1, scale: 1.2, duration: 0.16, ease: 'sine.inOut' },
                { x: -1.5, y: 0.4, opacity: 0.9, scale: 1.02, duration: 0.16, ease: 'sine.out' }
              ]
            },
            0.1
          )
        }
        if (reflection) {
          tl.to(
            reflection,
            {
              keyframes: [
                { x: 4, y: 3, rotation: 1.1, scaleY: 0.92, opacity: 0.48, duration: 0.26, ease: 'power2.out' },
                { x: -3.5, y: -1.8, rotation: -0.9, scaleY: 1.07, opacity: 0.63, duration: 0.26, ease: 'sine.inOut' },
                { x: 5, y: 3.5, rotation: 1.35, scaleY: 0.9, opacity: 0.45, duration: 0.24, ease: 'power2.out' },
                { x: -4, y: -2, rotation: -1.1, scaleY: 1.08, opacity: 0.65, duration: 0.22, ease: 'sine.inOut' },
                { x: 6.5, y: 4.5, rotation: 1.7, scaleY: 0.86, opacity: 0.4, duration: 0.2, ease: 'power2.out' },
                { x: -4.5, y: -2.5, rotation: -1.25, scaleY: 1.1, opacity: 0.66, duration: 0.19, ease: 'sine.inOut' },
                { x: 7.5, y: 5, rotation: 1.9, scaleY: 0.84, opacity: 0.38, duration: 0.18, ease: 'power2.out' },
                { x: -5, y: -2.8, rotation: -1.4, scaleY: 1.12, opacity: 0.68, duration: 0.17, ease: 'sine.inOut' },
                { x: 8, y: 5.5, rotation: 2.05, scaleY: 0.82, opacity: 0.36, duration: 0.16, ease: 'power2.out' },
                { x: 1, y: 0.5, rotation: 0.2, scaleY: 1, opacity: 0.54, duration: 0.16, ease: 'sine.out' }
              ]
            },
            0.1
          )
        }
        // Peel the mist veil left → right locked to the boat center ahead of the sharks.
        tl.to(
          veil,
          { clipPath: 'inset(0% 0% 0% 100%)', duration: 1.41, ease: 'none' },
          0.36
        ).to(label, { opacity: 0, y: -10, duration: 0.42, ease: 'power2.in' }, 1.08)
        if (veil) tl.set(veil, { display: 'none' }, 1.79)
        if (boat) tl.set(boat, { display: 'none' }, 2.16)

        // Accelerating pack of 5 sharks sharing the frame with the fleeing boat and closing the gap.
        SHARK_PACK.forEach((shark, i) => {
          const el = sharkRefs.current[i]
          if (!el) return
          const sw = el.offsetWidth || 240
          const sharkStart = -sw - 120
          const sharkEnd = vw + 180
          const d = shark.duration
          gsap.set(el, {
            display: 'block',
            x: sharkStart,
            y: 0,
            rotation: 0,
            scaleX: 1,
            scaleY: 1,
            opacity: shark.baseOpacity,
            force3D: true
          })
          // Predatory power1.in curve closes the gap rapidly behind the boat's stern wake.
          tl.to(
            el,
            { x: sharkEnd, duration: d, ease: 'power1.in', force3D: true },
            shark.delay
          )
          if (shark.submerge) {
            // Mid-chase stalk dive beneath the surface followed by a violent breaching lunge.
            tl.to(
              el,
              {
                keyframes: [
                  { y: -6, rotation: -2.4, scaleX: 1.03, scaleY: 1.04, opacity: shark.baseOpacity, duration: d * 0.2, ease: 'power2.out' },
                  { y: 34, rotation: 3.8, scaleX: 0.96, scaleY: 0.48, opacity: 0.22, duration: d * 0.22, ease: 'sine.inOut' },
                  { y: 30, rotation: 2.2, scaleX: 0.98, scaleY: 0.56, opacity: 0.28, duration: d * 0.14, ease: 'none' },
                  { y: -11, rotation: -4.4, scaleX: 1.06, scaleY: 1.14, opacity: 1, duration: d * 0.18, ease: 'power3.out' },
                  { y: 4, rotation: 1.4, scaleX: 1.0, scaleY: 0.96, opacity: shark.baseOpacity, duration: d * 0.14, ease: 'sine.inOut' },
                  { y: -5, rotation: -2.2, scaleX: 1.04, scaleY: 1.06, opacity: shark.baseOpacity, duration: d * 0.12, ease: 'power2.out' }
                ],
                force3D: true
              },
              shark.delay
            )
          } else {
            // Tail-kick surge lunges with cresting dorsal rise & wave-chop recovery.
            tl.to(
              el,
              {
                keyframes: [
                  { y: -shark.yAmp * 0.72, rotation: shark.tilt * 0.72, scaleX: 1.03, scaleY: 1.04, duration: d * 0.18, ease: 'power2.out' },
                  { y: shark.yAmp * 0.65, rotation: -shark.tilt * 0.55, scaleX: 0.98, scaleY: 0.94, duration: d * 0.18, ease: 'sine.inOut' },
                  { y: -shark.yAmp * 0.95, rotation: shark.tilt * 0.95, scaleX: 1.045, scaleY: 1.08, duration: d * 0.18, ease: 'power2.out' },
                  { y: shark.yAmp * 0.55, rotation: -shark.tilt * 0.45, scaleX: 0.985, scaleY: 0.95, duration: d * 0.16, ease: 'sine.inOut' },
                  { y: -shark.yAmp * 1.15, rotation: shark.tilt * 1.12, scaleX: 1.055, scaleY: 1.12, duration: d * 0.16, ease: 'power3.out' },
                  { y: -1, rotation: -0.6, scaleX: 1.01, scaleY: 1, duration: d * 0.14, ease: 'sine.out' }
                ],
                force3D: true
              },
              shark.delay
            )
          }
          tl.set(el, { display: 'none' }, shark.delay + d + 0.02)
        })
        break
      }
    }

    // Wall-clock fail-safe: reveal the page even if the ticker is clamped.
    settleTimerRef.current = window.setTimeout(settle, (tl.duration() + 2.5) * 1000)

    return () => {
      if (settleTimerRef.current) {
        window.clearTimeout(settleTimerRef.current)
        settleTimerRef.current = undefined
      }
      tl.kill()
    }
  }, [transition, inkCover, inkDrop])

  /* ------------------------------------------------------------------ outro */
  const requestClose = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    if (settleTimerRef.current) {
      window.clearTimeout(settleTimerRef.current)
      settleTimerRef.current = undefined
    }

    const page = pageRef.current
    const inner = innerRef.current
    const scroll = scrollRef.current
    const bar = page?.querySelector('.section-page__bar')
    const veil = veilRef.current
    const label = labelRef.current
    const wave = waveRef.current
    const alpha = alphaRef.current
    const wipe = wipeRef.current
    const boat = boatRef.current
    const hull = hullRef.current
    const contact = contactRef.current
    const lantern = lanternRef.current
    const reflection = reflectionRef.current

    if (!page || !inner || !scroll || prefersReducedMotion()) {
      finish()
      return
    }

    timelineRef.current?.kill()
    const tl = gsap.timeline({ onComplete: finish })
    timelineRef.current = tl
    page.setAttribute('aria-busy', 'true')

    const dim = (at: number) => {
      if (bar) tl.to(bar, { y: -14, opacity: 0, duration: 0.3, ease: 'power2.in' }, at)
      tl.to(scroll, { y: 22, opacity: 0, duration: 0.35, ease: 'power2.in' }, at)
    }

    switch (transition) {
      case 'rise': {
        dim(0)
        tl.to(
          page,
          {
            clipPath: 'inset(100% 0% 0% 0%)',
            scale: 0.66,
            opacity: 0.5,
            duration: 0.55,
            ease: 'power3.inOut'
          },
          0.1
        )
        break
      }

      case 'curtain': {
        dim(0)
        gsap.set(veil, {
          display: 'block',
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)'
        })
        gsap.set(label, { yPercent: -120, opacity: 0 })
        tl.to(
          veil,
          {
            clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
            duration: 0.55,
            ease: 'expo.inOut'
          },
          0
        ).to(
          label,
          { yPercent: 0, opacity: 1, duration: 0.45, ease: 'power3.out' },
          0.15
        )
        break
      }

      case 'wave': {
        dim(0)
        gsap.set(veil, { display: 'block' })
        gsap.set(wave, { attr: { d: 'M 0 0 V 0 Q 50 0 100 0 V 0 z' } })
        tl.to(wave, {
          attr: { d: 'M 0 0 V 50 Q 50 0 100 50 V 0 z' },
          duration: 0.4,
          ease: 'sine.inOut'
        }).to(wave, {
          attr: { d: 'M 0 0 V 100 Q 50 100 100 100 V 0 z' },
          duration: 0.5,
          ease: 'sine.inOut'
        })
        break
      }

      case 'dissolve': {
        dim(0)
        gsap.set(veil, { display: 'block' })
        gsap.set(alpha, { attr: { intercept: -44 } })
        tl.to(alpha, {
          attr: { intercept: 4 },
          duration: 0.55,
          ease: 'power2.inOut'
        })
        break
      }

      case 'ink': {
        // If Escape interrupts the opening, continue from the current radius.
        if (veil?.style.display !== 'block') {
          gsap.set(veil, { display: 'block', clipPath: inkDrop })
        }
        tl.to(label, { opacity: 0, duration: 0.15 }, 0)
          .to(veil, { clipPath: inkCover, duration: 0.48, ease: 'power3.inOut' }, 0)
          .set(inner, { autoAlpha: 0 })
          .to(veil, { clipPath: inkDrop, duration: 0.52, ease: 'power3.inOut' })
        break
      }

      case 'corner': {
        dim(0)
        gsap.set(veil, { display: 'block' })
        gsap.set(wipe, { display: 'block', clipPath: 'inset(0 0 100% 0)' })
        tl.to(wipe, {
          clipPath: 'inset(0 0 0% 0)',
          duration: 0.45,
          ease: 'power2.in'
        }).to(
          page,
          {
            clipPath: 'polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)',
            duration: 0.6,
            ease: 'power3.inOut'
          },
          '-=0.05'
        )
        break
      }

      case 'iris': {
        dim(0)
        tl.to(page, {
          clipPath: 'circle(0% at 50% 62%)',
          duration: 0.6,
          ease: 'power3.inOut'
        })
        break
      }

      case 'boat': {
        const vw = window.innerWidth
        const bw = boat?.offsetWidth || Math.min(440, Math.max(270, vw * 0.34))
        const startX = -bw - 40
        const endX = vw + 120
        sharkRefs.current.forEach(el => {
          if (el) gsap.set(el, { display: 'none' })
        })
        dim(0)
        gsap.set(veil, {
          display: 'block',
          opacity: 1,
          clipPath: 'inset(0% 100% 0% 0%)'
        })
        gsap.set(label, { y: 0, opacity: 1 })
        if (boat) {
          gsap.set(boat, {
            display: 'block',
            x: startX,
            y: 0,
            rotation: 0,
            force3D: true
          })
          tl.to(boat, { x: endX, duration: 1.38, ease: 'none', force3D: true }, 0)
        }
        if (hull) {
          gsap.set(hull, { x: 0, y: 0, rotation: 0, force3D: true })
          tl.to(
            hull,
            {
              keyframes: [
                { x: 8, y: -6.5, rotation: -2.4, duration: 0.23, ease: 'power2.out' },
                { x: -3, y: 4.5, rotation: 1.8, duration: 0.23, ease: 'sine.inOut' },
                { x: 9, y: -7, rotation: -2.6, duration: 0.23, ease: 'power2.out' },
                { x: -3, y: 5, rotation: 1.9, duration: 0.23, ease: 'sine.inOut' },
                { x: 7, y: -6, rotation: -2.1, duration: 0.23, ease: 'power2.out' },
                { x: 0, y: 1.5, rotation: 0.5, duration: 0.23, ease: 'sine.out' }
              ],
              force3D: true
            },
            0
          )
        }
        if (contact) {
          tl.to(
            contact,
            {
              keyframes: [
                { scaleX: 0.92, opacity: 0.58, duration: 0.23, ease: 'power2.out' },
                { scaleX: 1.08, opacity: 1, duration: 0.23, ease: 'sine.inOut' },
                { scaleX: 0.91, opacity: 0.56, duration: 0.23, ease: 'power2.out' },
                { scaleX: 1.09, opacity: 1, duration: 0.23, ease: 'sine.inOut' },
                { scaleX: 0.93, opacity: 0.62, duration: 0.23, ease: 'power2.out' },
                { scaleX: 1.02, opacity: 0.88, duration: 0.23, ease: 'sine.out' }
              ]
            },
            0
          )
        }
        if (lantern) {
          gsap.set(lantern, { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 1, opacity: 0.85 })
          tl.to(
            lantern,
            {
              keyframes: [
                { x: -3, y: 1, opacity: 0.96, scale: 1.09, duration: 0.23, ease: 'sine.inOut' },
                { x: 2.5, y: -1, opacity: 0.72, scale: 0.93, duration: 0.23, ease: 'sine.inOut' },
                { x: -3.5, y: 1.2, opacity: 1, scale: 1.12, duration: 0.23, ease: 'sine.inOut' },
                { x: 2.5, y: -1, opacity: 0.76, scale: 0.95, duration: 0.23, ease: 'sine.inOut' },
                { x: -2.5, y: 0.8, opacity: 0.96, scale: 1.07, duration: 0.23, ease: 'sine.inOut' },
                { x: 0, y: 0, opacity: 0.86, scale: 1, duration: 0.23, ease: 'sine.out' }
              ]
            },
            0
          )
        }
        if (reflection) {
          tl.to(
            reflection,
            {
              keyframes: [
                { x: 5, y: 3.5, rotation: 1.3, scaleY: 0.9, opacity: 0.45, duration: 0.23, ease: 'power2.out' },
                { x: -4, y: -2, rotation: -1, scaleY: 1.08, opacity: 0.64, duration: 0.23, ease: 'sine.inOut' },
                { x: 5, y: 4, rotation: 1.4, scaleY: 0.89, opacity: 0.44, duration: 0.23, ease: 'power2.out' },
                { x: -4, y: -2.2, rotation: -1.1, scaleY: 1.08, opacity: 0.65, duration: 0.23, ease: 'sine.inOut' },
                { x: 4, y: 3, rotation: 1.1, scaleY: 0.92, opacity: 0.48, duration: 0.23, ease: 'power2.out' },
                { x: 0, y: 0, rotation: 0, scaleY: 1, opacity: 0.56, duration: 0.23, ease: 'sine.out' }
              ]
            },
            0
          )
        }
        tl.to(
          veil,
          { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.97, ease: 'none' },
          0.18
        ).to(label, { opacity: 0, duration: 0.24, ease: 'power2.in' }, 1.12)
        break
      }
    }

    // Wall-clock fail-safe so a throttled ticker can never leave the overlay
    // stuck on screen after the user asked to close it.
    closeTimerRef.current = window.setTimeout(finish, (tl.duration() + 1.8) * 1000)

    return
  }, [finish, transition, inkCover, inkDrop])

  /* --------------------------------------------------------- page plumbing */
  const closeRef = useRef(requestClose)
  closeRef.current = requestClose

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const shell = document.querySelector('.site-shell')
    document.body.style.overflow = 'hidden'
    shell?.setAttribute('inert', '')
    window.dispatchEvent(new Event('portfolio:overlay-open'))

    const focusFrame = requestAnimationFrame(() => scrollRef.current?.focus({ preventScroll: true }))
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (closingRef.current || historyBackedRef.current) return
        if (window.history.state?.sectionId) {
          historyBackedRef.current = true
          window.history.back()
        } else {
          closeRef.current()
        }
      }
    }
    const onPopState = () => {
      closeRef.current()
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('popstate', onPopState)

    return () => {
      cancelAnimationFrame(focusFrame)
      document.body.style.overflow = previousOverflow
      shell?.removeAttribute('inert')
      window.dispatchEvent(new Event('portfolio:overlay-close'))
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('popstate', onPopState)
    }
  }, [])

  useEffect(() => () => {
    if (settleTimerRef.current) window.clearTimeout(settleTimerRef.current)
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current)
    timelineRef.current?.kill()
  }, [])

  const content = (
    <div
      ref={pageRef}
      className="section-page"
      data-transition={transition}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div ref={innerRef} className="section-page__inner">
        {showHeading && (
          <header className="section-page__bar">
            <div className="section-page__heading">
              <span className="section-page__eyebrow">Portfolio</span>
              <span className="section-page__title">{title}</span>
              {subtitle && <span className="section-page__subtitle">{subtitle}</span>}
            </div>
          </header>
        )}
        <div ref={scrollRef} className="section-page__scroll" tabIndex={-1}>
          {children}
        </div>
        <SectionSwallow sectionId={sectionId} scrollRef={scrollRef} />
      </div>

      {(transition === 'curtain' || transition === 'corner') && (
        <div ref={veilRef} className={`section-page__veil section-page__veil--${transition}`}>
          {transition === 'curtain' && (
            <span ref={labelRef} className="section-page__veil-label">
              {title}
            </span>
          )}
          {transition === 'corner' && <div ref={wipeRef} className="section-page__wipe" />}
        </div>
      )}

      {transition === 'wave' && (
        <div ref={veilRef} className="section-page__veil section-page__veil--wave">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <path ref={waveRef} d="M 0 100 V 100 Q 50 100 100 100 V 100 z" />
          </svg>
        </div>
      )}

      {transition === 'dissolve' && (
        <div ref={veilRef} className="section-page__veil section-page__veil--dissolve">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <filter id="section-dissolve" x="-10%" y="-10%" width="120%" height="120%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.22"
                  numOctaves="3"
                  seed="4"
                  result="noise"
                />
                <feColorMatrix
                  in="noise"
                  type="matrix"
                  values="0 0 0 0 0.043  0 0 0 0 0.071  0 0 0 0 0.125  1 0 0 0 0"
                />
                <feComponentTransfer>
                  <feFuncA ref={alphaRef} type="linear" slope="40" intercept="-44" />
                </feComponentTransfer>
              </filter>
            </defs>
            <rect width="100" height="100" fill="#0b1220" filter="url(#section-dissolve)" />
          </svg>
        </div>
      )}

      {transition === 'ink' && (
        <div ref={veilRef} className="section-page__veil section-page__veil--ink" aria-hidden="true">
          <span ref={labelRef} className="section-page__veil-label">{title}</span>
        </div>
      )}

      {transition === 'boat' && (
        <>
          {/* Shared ripple filter kept outside boat/shark wrappers so it stays active after the boat hides */}
          <svg width="0" height="0" className="section-page__boat-defs" focusable="false" aria-hidden="true">
            <defs>
              <filter id="sumi-water-ripple" x="-8%" y="-8%" width="116%" height="120%">
                <feTurbulence type="fractalNoise" baseFrequency="0.014 0.24" numOctaves="2" seed="7" result="wave" />
                <feDisplacementMap in="SourceGraphic" in2="wave" scale="5.5" xChannelSelector="R" yChannelSelector="G" />
              </filter>
            </defs>
          </svg>

          <div ref={veilRef} className="section-page__veil section-page__veil--boat" aria-hidden="true">
            <span ref={labelRef} className="section-page__boat-title">
              {title}
              <span className="section-page__boat-dot" />
            </span>
            <svg className="section-page__boat-horizon" viewBox="0 0 1440 260" preserveAspectRatio="none">
              <defs>
                <linearGradient id="boat-water-wash" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#cfc0a5" stopOpacity="0.46" />
                  <stop offset="48%" stopColor="#ddd0b8" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#ede2ce" stopOpacity="0.55" />
                </linearGradient>
                <linearGradient id="boat-mountain-far" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#c9bca6" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#e8dac2" stopOpacity="0.06" />
                </linearGradient>
                <linearGradient id="boat-mountain-mid" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#b0a28c" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#e3d5bc" stopOpacity="0.1" />
                </linearGradient>
              </defs>
              {/* Distant misty mountain ridges */}
              <path
                d="M 0 108 C 120 70, 220 52, 340 78 C 460 104, 590 42, 740 62 C 890 82, 1020 34, 1180 68 C 1290 92, 1370 76, 1440 88 L 1440 168 L 0 168 Z"
                fill="url(#boat-mountain-far)"
              />
              <path
                d="M 0 140 C 160 102, 310 128, 490 96 C 640 68, 790 124, 960 106 C 1120 90, 1270 122, 1440 98 L 1440 168 L 0 168 Z"
                fill="url(#boat-mountain-mid)"
              />
              {/* Calm river surface */}
              <rect x="0" y="168" width="1440" height="92" fill="url(#boat-water-wash)" />
              <line x1="0" y1="168" x2="1440" y2="168" stroke="#5f5243" strokeOpacity="0.26" strokeWidth="1" />
              {/* Subtle sumi-e water shimmer strokes */}
              <g strokeLinecap="round" fill="none">
                <line x1="90" y1="184" x2="290" y2="184" stroke="#faf4e8" strokeOpacity="0.55" strokeWidth="1.4" />
                <line x1="520" y1="196" x2="820" y2="196" stroke="#7a6855" strokeOpacity="0.16" strokeWidth="1.1" />
                <line x1="980" y1="186" x2="1240" y2="186" stroke="#e04f1a" strokeOpacity="0.14" strokeWidth="1.2" />
                <line x1="210" y1="214" x2="470" y2="214" stroke="#7a6855" strokeOpacity="0.14" strokeWidth="1" />
                <line x1="760" y1="226" x2="1120" y2="226" stroke="#faf4e8" strokeOpacity="0.48" strokeWidth="1.5" />
                <line x1="1180" y1="242" x2="1390" y2="242" stroke="#7a6855" strokeOpacity="0.12" strokeWidth="1" />
              </g>
            </svg>
          </div>

          <div ref={boatRef} className="section-page__boat" aria-hidden="true">
            {/* Long trailing wake & mist behind stern */}
            <div className="section-page__boat-wake-trail" />

            {/* Rippling flipped water reflection directly below the hull waterline */}
            <div ref={reflectionRef} className="section-page__boat-reflection">
              <img src="/images/sumi-boat.png" alt="" draggable={false} decoding="async" />
              <span className="section-page__boat-lantern-water" />
            </div>

            {/* Hull contact shadow & surface ripples right at the waterline */}
            <div ref={contactRef} className="section-page__boat-contact" />
            <svg className="section-page__boat-ripples" viewBox="0 0 1024 120" preserveAspectRatio="none">
              {/* Bow curl spray */}
              <path
                d="M 812 52 C 838 46, 858 38, 868 28 C 858 46, 846 56, 822 60 Z"
                fill="#fffaf0"
                fillOpacity="0.72"
              />
              <path
                d="M 790 56 Q 832 52, 866 42"
                fill="none"
                stroke="#fffdf7"
                strokeOpacity="0.82"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
              {/* Main bow-to-stern waterline sheen */}
              <path
                d="M 155 58 Q 490 66, 838 56"
                fill="none"
                stroke="#fff9ee"
                strokeOpacity="0.65"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
              <path
                d="M 110 66 Q 485 74, 862 63"
                fill="none"
                stroke="#3d3126"
                strokeOpacity="0.22"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Expanding V-wake lines trailing behind stern */}
              <path
                d="M 162 62 Q 40 66, -120 72"
                fill="none"
                stroke="#fffaf0"
                strokeOpacity="0.55"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M 140 72 Q 20 82, -140 94"
                fill="none"
                stroke="#e04f1a"
                strokeOpacity="0.24"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              {/* Oar dip concentric ripples */}
              <ellipse className="section-page__boat-oar-ripple" cx="30" cy="84" rx="28" ry="6" fill="none" stroke="#fffaf0" strokeWidth="1.8" />
              <ellipse className="section-page__boat-oar-ripple section-page__boat-oar-ripple--2" cx="30" cy="84" rx="46" ry="9" fill="none" stroke="#4f4033" strokeWidth="1.2" />
            </svg>

            {/* Realistic painted wooden wasen boat + boatman */}
            <div ref={hullRef} className="section-page__boat-hull">
              <div className="section-page__boat-figure">
                <img className="section-page__boat-img" src="/images/sumi-boat.png" alt="" draggable={false} decoding="async" />
                {/* Warm flickering lantern light bloom */}
                <span ref={lanternRef} className="section-page__boat-lantern-glow" />
              </div>
            </div>

            {/* Soft low river mist veil kissing the reflection edge */}
            <div className="section-page__boat-mist" />
          </div>

          {/* Staggered pack of sharks slicing through the water after the boat */}
          {SHARK_PACK.map((shark, i) => (
            <div
              key={shark.key}
              ref={el => { sharkRefs.current[i] = el }}
              className={`section-page__shark ${shark.className}`}
              aria-hidden="true"
            >
              <div className="section-page__shark-wake" />
              <div className="section-page__shark-churn" />
              <div className="section-page__shark-under" />
              <div className="section-page__shark-reflection">
                <img src={shark.src} alt="" draggable={false} decoding="async" />
              </div>
              <div className="section-page__shark-body">
                <img className="section-page__shark-img" src={shark.src} alt="" draggable={false} decoding="async" />
                <svg className="section-page__shark-spray" viewBox="0 0 140 54" preserveAspectRatio="none">
                  {/* Dynamic bow-slice splash arc */}
                  <path
                    d="M 8 46 C 30 30, 56 16, 86 6 C 72 22, 62 34, 58 46 Z"
                    fill="#fffaf0"
                    fillOpacity="0.86"
                  />
                  <path
                    d="M 0 49 Q 48 41, 108 32"
                    fill="none"
                    stroke="#fffdf7"
                    strokeOpacity="0.92"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                  {/* Trailing foam chevron behind dorsal fin */}
                  <path
                    d="M -68 48 Q -24 44, 24 40"
                    fill="none"
                    stroke="#fffaf0"
                    strokeOpacity="0.58"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  {/* Airborne droplets flung forward off the fin */}
                  <circle cx="94" cy="14" r="2.4" fill="#fffdf7" fillOpacity="0.9" />
                  <circle cx="104" cy="24" r="1.8" fill="#fffdf7" fillOpacity="0.78" />
                  <circle cx="78" cy="8" r="1.6" fill="#fffdf7" fillOpacity="0.82" />
                  <circle cx="116" cy="30" r="1.3" fill="#fffdf7" fillOpacity="0.65" />
                  <circle cx="66" cy="18" r="2" fill="#fffaf0" fillOpacity="0.7" />
                </svg>
              </div>
            </div>
          ))}
        </>
      )}
    </div>
  )

  return createPortal(content, document.body)
}
