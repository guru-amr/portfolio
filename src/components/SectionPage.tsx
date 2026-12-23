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
        gsap.set(inner, { opacity: 0 })
        gsap.set(veil, {
          display: 'block',
          opacity: 0,
          clipPath: 'inset(0% 0% 0% 0%)'
        })
        gsap.set(label, { y: 18, opacity: 0 })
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
        tl.to(veil, { opacity: 1, duration: 0.34, ease: 'power2.out' }, 0)
          .to(label, { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' }, 0.1)
          .set(inner, { opacity: 1 }, 0.36)
        if (boat) {
          tl.to(
            boat,
            { x: endX, duration: 1.94, ease: 'none', force3D: true },
            0.14
          )
        }
        // Layered oar-stroke surges, bow lift, and settling troughs on the hull.
        if (hull) {
          tl.to(
            hull,
            {
              keyframes: [
                { x: 9, y: -7, rotation: -2.6, duration: 0.24, ease: 'power2.out' },
                { x: -3, y: 4.5, rotation: 1.85, duration: 0.25, ease: 'sine.inOut' },
                { x: 8, y: -6.5, rotation: -2.35, duration: 0.23, ease: 'power2.out' },
                { x: -3.5, y: 5.5, rotation: 2.05, duration: 0.26, ease: 'sine.inOut' },
                { x: 10, y: -7.5, rotation: -2.7, duration: 0.24, ease: 'power2.out' },
                { x: -2.5, y: 4, rotation: 1.65, duration: 0.24, ease: 'sine.inOut' },
                { x: 7, y: -5.5, rotation: -2.1, duration: 0.24, ease: 'power2.out' },
                { x: 0, y: 1.5, rotation: 0.6, duration: 0.24, ease: 'sine.out' }
              ],
              force3D: true
            },
            0.14
          )
        }
        if (contact) {
          tl.to(
            contact,
            {
              keyframes: [
                { scaleX: 0.92, opacity: 0.58, duration: 0.24, ease: 'power2.out' },
                { scaleX: 1.08, opacity: 1, duration: 0.25, ease: 'sine.inOut' },
                { scaleX: 0.93, opacity: 0.62, duration: 0.23, ease: 'power2.out' },
                { scaleX: 1.1, opacity: 1, duration: 0.26, ease: 'sine.inOut' },
                { scaleX: 0.91, opacity: 0.56, duration: 0.24, ease: 'power2.out' },
                { scaleX: 1.07, opacity: 0.96, duration: 0.24, ease: 'sine.inOut' },
                { scaleX: 0.94, opacity: 0.64, duration: 0.24, ease: 'power2.out' },
                { scaleX: 1.02, opacity: 0.88, duration: 0.24, ease: 'sine.out' }
              ]
            },
            0.14
          )
        }
        if (lantern) {
          tl.to(
            lantern,
            {
              keyframes: [
                { x: -3.5, y: 1, opacity: 0.96, scale: 1.09, duration: 0.24, ease: 'sine.inOut' },
                { x: 2.5, y: -1, opacity: 0.72, scale: 0.93, duration: 0.25, ease: 'sine.inOut' },
                { x: -3, y: 1.2, opacity: 1, scale: 1.12, duration: 0.23, ease: 'sine.inOut' },
                { x: 3, y: -1, opacity: 0.75, scale: 0.95, duration: 0.26, ease: 'sine.inOut' },
                { x: -3.5, y: 1, opacity: 0.98, scale: 1.1, duration: 0.24, ease: 'sine.inOut' },
                { x: 2, y: -0.8, opacity: 0.78, scale: 0.96, duration: 0.24, ease: 'sine.inOut' },
                { x: -2.5, y: 0.8, opacity: 0.95, scale: 1.06, duration: 0.24, ease: 'sine.inOut' },
                { x: 0, y: 0, opacity: 0.86, scale: 1, duration: 0.24, ease: 'sine.out' }
              ]
            },
            0.14
          )
        }
        if (reflection) {
          tl.to(
            reflection,
            {
              keyframes: [
                { x: 5, y: 4, rotation: 1.4, scaleY: 0.9, opacity: 0.44, duration: 0.24, ease: 'power2.out' },
                { x: -4, y: -2, rotation: -1, scaleY: 1.08, opacity: 0.64, duration: 0.25, ease: 'sine.inOut' },
                { x: 5, y: 3.5, rotation: 1.2, scaleY: 0.92, opacity: 0.46, duration: 0.23, ease: 'power2.out' },
                { x: -4, y: -2.5, rotation: -1.1, scaleY: 1.09, opacity: 0.65, duration: 0.26, ease: 'sine.inOut' },
                { x: 6, y: 4, rotation: 1.5, scaleY: 0.89, opacity: 0.43, duration: 0.24, ease: 'power2.out' },
                { x: -3, y: -1.5, rotation: -0.9, scaleY: 1.06, opacity: 0.62, duration: 0.24, ease: 'sine.inOut' },
                { x: 4, y: 3, rotation: 1.1, scaleY: 0.93, opacity: 0.48, duration: 0.24, ease: 'power2.out' },
                { x: 0, y: 0, rotation: 0, scaleY: 1, opacity: 0.56, duration: 0.24, ease: 'sine.out' }
              ]
            },
            0.14
          )
        }
        // Peel the mist veil left → right directly behind the sailing boat center.
        tl.to(
          veil,
          { clipPath: 'inset(0% 0% 0% 100%)', duration: 1.37, ease: 'none' },
          0.39
        ).to(label, { opacity: 0, y: -10, duration: 0.42, ease: 'power2.in' }, 1.12)
        reveal(1.06)
        tl.set(veil, { display: 'none' })
        if (boat) tl.set(boat, { display: 'none' })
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
            {/* Hidden filter for rippled watercolor reflection */}
            <svg width="0" height="0" className="section-page__boat-defs" focusable="false">
              <defs>
                <filter id="sumi-water-ripple" x="-8%" y="-8%" width="116%" height="120%">
                  <feTurbulence type="fractalNoise" baseFrequency="0.014 0.24" numOctaves="2" seed="7" result="wave" />
                  <feDisplacementMap in="SourceGraphic" in2="wave" scale="5.5" xChannelSelector="R" yChannelSelector="G" />
                </filter>
              </defs>
            </svg>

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
        </>
      )}
    </div>
  )

  return createPortal(content, document.body)
}
