import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './SumiParallax.css'

gsap.registerPlugin(ScrollTrigger)

const PANORAMA_SRC = '/images/sumi-panorama.jpg'
const VALLEY_SRC = '/images/sumi-valley-bg.jpg'
const TILE_COUNT = 3
const PANEL_ASPECT = 3106 / 887

type SumiParallaxProps = {
  variant: 'hero' | 'explore'
}

export default function SumiParallax({ variant }: SumiParallaxProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const valleyRef = useRef<HTMLImageElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const trigger = container?.closest('section')
    const target = variant === 'hero' ? trackRef.current : valleyRef.current
    if (!container || !trigger || !target) return undefined

    const getHeroPanelWidth = () => Math.max(1, container.clientHeight) * PANEL_ASPECT
    const getHeroBaseX = () => {
      const vw = container.clientWidth
      const panelWidth = getHeroPanelWidth()
      // Anchor middle panorama tile so the vermilion sun sits behind the lanyard.
      return -panelWidth + (vw * 0.72 - panelWidth * 0.425)
    }
    const getHeroTravel = () => Math.min(container.clientWidth * 0.55, getHeroPanelWidth() * 0.25)
    const getExploreTravel = () => Math.round(container.clientWidth * 0.14)

    const mm = gsap.matchMedia()

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (variant === 'hero') {
        gsap.set(target, { x: getHeroBaseX(), force3D: true })
        gsap.fromTo(
          target,
          { x: () => getHeroBaseX() },
          {
            x: () => getHeroBaseX() - getHeroTravel(),
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger,
              start: 'top top',
              end: 'bottom top',
              scrub: 1.2,
              invalidateOnRefresh: true,
            },
          }
        )
      } else {
        gsap.set(target, { x: 0, force3D: true })
        gsap.fromTo(
          target,
          { x: 0 },
          {
            x: () => -getExploreTravel(),
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: 1.2,
              invalidateOnRefresh: true,
            },
          }
        )
      }
    })

    mm.add('(prefers-reduced-motion: reduce)', () => {
      gsap.set(target, { x: variant === 'hero' ? getHeroBaseX() : 0, force3D: true })
    })

    let lastWidth = container.clientWidth
    let lastHeight = container.clientHeight
    let refreshRaf = 0

    const resizeObserver = new ResizeObserver(() => {
      const nextWidth = container.clientWidth
      const nextHeight = container.clientHeight
      if (Math.abs(nextWidth - lastWidth) < 2 && Math.abs(nextHeight - lastHeight) < 2) return
      lastWidth = nextWidth
      lastHeight = nextHeight
      cancelAnimationFrame(refreshRaf)
      refreshRaf = requestAnimationFrame(() => ScrollTrigger.refresh())
    })
    resizeObserver.observe(container)

    return () => {
      cancelAnimationFrame(refreshRaf)
      resizeObserver.disconnect()
      mm.revert()
    }
  }, [variant])

  return (
    <div
      ref={containerRef}
      className={`sumi-parallax sumi-parallax--${variant}`}
      aria-hidden="true"
    >
      {variant === 'hero' ? (
        <div ref={trackRef} className="sumi-parallax__track">
          {Array.from({ length: TILE_COUNT }, (_, index) => (
            <img
              key={`hero-${index}`}
              className="sumi-parallax__tile"
              src={PANORAMA_SRC}
              alt=""
              draggable={false}
              decoding="async"
              loading="eager"
            />
          ))}
        </div>
      ) : (
        <img
          ref={valleyRef}
          className="sumi-parallax__valley"
          src={VALLEY_SRC}
          alt=""
          draggable={false}
          decoding="async"
          loading="eager"
        />
      )}
      <div className={`sumi-parallax__veil sumi-parallax__veil--${variant}`} />
    </div>
  )
}
