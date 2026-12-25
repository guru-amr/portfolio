import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { MutableRefObject } from 'react'
import About from '../sections/About'
import Achievements from '../sections/Achievements'
import Contact from '../sections/Contact'
import Education from '../sections/Education'
import Experience from '../sections/Experience'
import Projects from '../sections/Projects'
import GitHub from '../sections/GitHub'
import Skills from '../sections/Skills'
import SectionPage from './SectionPage'
import SumiParallax from './SumiParallax'
import type { BounceCardState } from './BounceCards'
import './PortfolioCarousel.css'

const BounceCards = lazy(() => import('./BounceCards'))

function ProjectsSection() {
  return (
    <>
      <Projects />
      <GitHub />
    </>
  )
}

const SECTIONS = {
  projects: ProjectsSection,
  education: Education,
  skills: Skills,
  experience: Experience,
  achievements: Achievements,
  about: About,
  contact: Contact,
} as const

type SectionId = keyof typeof SECTIONS

const baseItems: ReadonlyArray<{ id: SectionId; src: string; title: string }> = [
  { id: 'projects', src: '/images/carousel/projects.webp', title: 'Projects' },
  { id: 'education', src: '/images/carousel/education.webp', title: 'Education' },
  { id: 'skills', src: '/images/carousel/skills.webp', title: 'Skills' },
  { id: 'experience', src: '/images/carousel/experience.webp', title: 'Experience' },
  { id: 'achievements', src: '/images/carousel/achievements.webp', title: 'Achievements' },
  { id: 'contact', src: '/images/carousel/contact.webp', title: 'Contact' },
  { id: 'about', src: '/images/carousel/about.webp', title: 'About' },
]

const items = baseItems.map(item => ({ ...item, alt: item.title }))

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

function clearSectionState() {
  const state = window.history.state
  if (state && typeof state === 'object' && 'sectionId' in state) {
    const rest = { ...(state as Record<string, unknown>) }
    delete rest.sectionId
    window.history.replaceState(Object.keys(rest).length ? rest : null, '', window.location.href)
  }
}

const ABOUT_INDEX = items.findIndex(item => item.id === 'about')

type PortfolioCarouselProps = {
  aboutStageRef?: MutableRefObject<HTMLDivElement | null>
  onAboutCardUpdate?: (state: BounceCardState) => void
}

export default function PortfolioCarousel({ aboutStageRef, onAboutCardUpdate }: PortfolioCarouselProps = {}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const [stage, setStage] = useState({ width: 0, height: 0 })
  const [selection, setSelection] = useState<SectionId | null>(null)
  const selectionRef = useRef<SectionId | null>(null)
  selectionRef.current = selection

  const setStageNode = useCallback((node: HTMLDivElement | null) => {
    stageRef.current = node
    if (aboutStageRef) aboutStageRef.current = node
  }, [aboutStageRef])

  useEffect(() => {
    for (const src of [
      '/images/sumi-boat.png',
      '/images/sumi-shark-lead.png',
      '/images/sumi-shark-flank.png',
      '/images/education-map-bg.jpg',
      '/images/trekking-boy-walk.png',
      '/images/trekking-boy.png',
      '/images/exp-scroll-top.png',
      '/images/exp-scroll-mid.png',
      '/images/exp-scroll-bottom.png',
    ]) {
      const img = new Image()
      img.src = src
    }
  }, [])

  const handleCardUpdate = useCallback((index: number, state: BounceCardState) => {
    if (index === ABOUT_INDEX) onAboutCardUpdate?.(state)
  }, [onAboutCardUpdate])

  useEffect(() => {
    const node = stageRef.current
    if (!node) return undefined

    const update = () => {
      const rect = node.getBoundingClientRect()
      setStage({ width: Math.round(rect.width), height: Math.round(rect.height) })
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const cardSize = clamp(Math.round(stage.width * 0.2), 104, 210)
  const spread = Math.min(100, Math.max(28, Math.round((stage.width * 0.92 - cardSize) / (items.length - 1))))

  useEffect(() => {
    clearSectionState()
    const onPopState = (event: PopStateEvent) => {
      if (selectionRef.current) return
      const id = event.state?.sectionId as SectionId | undefined
      if (id && id in SECTIONS) setSelection(id)
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  function openSection(id: SectionId) {
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const state = window.history.state
    const nextState = state && typeof state === 'object' ? { ...state, sectionId: id } : { sectionId: id }
    window.history.pushState(nextState, '', window.location.href)
    setSelection(id)
  }

  function closeSection() {
    clearSectionState()
    setSelection(null)
    requestAnimationFrame(() => triggerRef.current?.focus?.())
  }

  const CurrentSection = selection ? SECTIONS[selection] : null
  const currentItem = selection ? items.find(item => item.id === selection) : null

  return (
    <section className="section portfolio-flex" aria-labelledby="portfolio-flex-title">
      <SumiParallax variant="explore" />
      <h2 id="portfolio-flex-title" className="wrap">Explore my portfolio</h2>
      <div ref={setStageNode} className="portfolio-flex-stage">
        {stage.width > 0 && (
          <Suspense fallback={null}>
            <BounceCards
              images={items.map(({ src, alt }) => ({ src, alt }))}
              containerWidth={stage.width}
              containerHeight={stage.height}
              cardSize={cardSize}
              spread={spread}
              rotation={10}
              arc={0}
              pushDistance={Math.round(cardSize * 0.8)}
              hoverScale={1.06}
              bounciness={0.6}
              animationDelay={0.5}
              animationStagger={0.06}
              borderWidth={5}
              borderColor="#000000"
              radius={25}
              shadow
              enableHover
              onCardClick={index => openSection(items[index].id)}
              onCardUpdate={handleCardUpdate}
            />
          </Suspense>
        )}
      </div>

      {CurrentSection && currentItem && (
        <SectionPage
          key={currentItem.id}
          sectionId={currentItem.id}
          transition="boat"
          title={currentItem.title}
          showHeading={false}
          onClosed={closeSection}
        >
          <CurrentSection />
        </SectionPage>
      )}
    </section>
  )
}
