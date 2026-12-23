import { useCallback, useRef } from 'react'
import Hero from '../sections/Hero'
import PortfolioCarousel from '../components/PortfolioCarousel'
import SwallowBird from '../components/SwallowBird'
import type { AboutPerchData, SwallowPerchData } from '../components/SwallowBird'
import type { LanyardImpulseFn, LanyardPerchState } from '../components/Lanyard'
import type { BounceCardState } from '../components/BounceCards'
import './Home.css'

export default function Home({ revealed = true, showLanyard = revealed }: { revealed?: boolean; showLanyard?: boolean }) {
  const lanyardHostRef = useRef<HTMLDivElement | null>(null)
  const aboutStageRef = useRef<HTMLDivElement | null>(null)
  const impulseRef = useRef<LanyardImpulseFn | null>(null)
  const lanyardPerchRef = useRef<SwallowPerchData>({
    x: 0, y: 0, angle: 0, scale: 1, speed: 0, grabbed: false, ready: false,
  })
  const aboutPerchRef = useRef<AboutPerchData>({
    x: 0, y: 0, angle: 0, scale: 1, speed: 0, visible: false, ready: false,
  })

  const handleLanyardPerchUpdate = useCallback((state: LanyardPerchState) => {
    lanyardPerchRef.current.x = state.x
    lanyardPerchRef.current.y = state.y
    lanyardPerchRef.current.angle = state.angle
    lanyardPerchRef.current.scale = state.scale
    lanyardPerchRef.current.speed = state.speed
    lanyardPerchRef.current.grabbed = state.grabbed
    lanyardPerchRef.current.ready = true
  }, [])

  const handleImpulseReady = useCallback((fn: LanyardImpulseFn | null) => {
    impulseRef.current = fn
  }, [])

  const handleAboutCardUpdate = useCallback((state: BounceCardState) => {
    aboutPerchRef.current.x = state.x
    aboutPerchRef.current.y = state.y
    aboutPerchRef.current.angle = state.angle
    aboutPerchRef.current.scale = state.scale
    aboutPerchRef.current.speed = state.speed
    aboutPerchRef.current.visible = state.visible
    aboutPerchRef.current.ready = true
  }, [])

  return (
    <div className="portfolio">
      <Hero
        revealed={revealed}
        showLanyard={showLanyard}
        lanyardHostRef={lanyardHostRef}
        onPerchUpdate={handleLanyardPerchUpdate}
        onImpulseReady={handleImpulseReady}
      />
      <PortfolioCarousel
        aboutStageRef={aboutStageRef}
        onAboutCardUpdate={handleAboutCardUpdate}
      />
      <SwallowBird
        lanyardPerchRef={lanyardPerchRef}
        aboutPerchRef={aboutPerchRef}
        lanyardHostRef={lanyardHostRef}
        aboutStageRef={aboutStageRef}
        impulseRef={impulseRef}
        active={revealed && showLanyard}
      />
    </div>
  )
}
