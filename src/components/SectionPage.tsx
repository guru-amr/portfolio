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
    </div>
  )

  return createPortal(content, document.body)
}
