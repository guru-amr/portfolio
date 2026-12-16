import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import About from '../sections/About'
import Achievements from '../sections/Achievements'
import Contact from '../sections/Contact'
import Education from '../sections/Education'
import Experience from '../sections/Experience'
import Projects from '../sections/Projects'
import GitHub from '../sections/GitHub'
import Skills from '../sections/Skills'
import SectionPage from './SectionPage'
import type { SectionTransition } from './SectionPage'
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

/** Each section opens with its own signature transition. */
const TRANSITIONS: Record<SectionId, SectionTransition> = {
  projects: 'rise',
  education: 'curtain',
  skills: 'wave',
  experience: 'dissolve',
  achievements: 'ink',
  about: 'corner',
  contact: 'iris',
}

const baseItems: ReadonlyArray<{ id: SectionId; src: string; title: string; subtitle?: string; showHeading?: boolean }> = [
  { id: 'projects', src: '/images/carousel/projects.jpg', title: 'Projects', showHeading: false },
  { id: 'education', src: '/images/carousel/education.jpg', title: 'Education', showHeading: false },
  { id: 'skills', src: '/images/carousel/skills.jpeg', title: 'Skills', showHeading: false },
  { id: 'experience', src: '/images/carousel/experience.webp', title: 'Experience', subtitle: 'Professional work' },
  { id: 'achievements', src: '/images/carousel/achievements.webp', title: 'Achievements', subtitle: 'Awards and certifications' },
  { id: 'contact', src: '/images/carousel/contact.webp', title: 'Contact', showHeading: false },
  { id: 'about', src: '/images/carousel/guru.png', title: 'About', showHeading: false },
]

const items = baseItems.map(item => ({ ...item, alt: item.title }))

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

export default function PortfolioCarousel() {
  const stageRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLElement | null>(null)
  const [stage, setStage] = useState({ width: 0, height: 0 })
  const [selection, setSelection] = useState<{ id: SectionId; origin: string } | null>(null)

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

  function openSection(id: SectionId, point: { x: number; y: number }) {
    triggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const x = clamp(point.x / window.innerWidth * 100, 0, 100)
    const y = clamp(point.y / window.innerHeight * 100, 0, 100)
    setSelection({ id, origin: `${x}% ${y}%` })
  }

  function closeSection() {
    setSelection(null)
    requestAnimationFrame(() => triggerRef.current?.focus?.())
  }

  const CurrentSection = selection ? SECTIONS[selection.id] : null
  const currentItem = selection ? items.find(item => item.id === selection.id) : null

  return (
    <section className="section portfolio-flex" aria-labelledby="portfolio-flex-title">
      <h2 id="portfolio-flex-title" className="wrap">Explore my portfolio</h2>
      <div ref={stageRef} className="portfolio-flex-stage">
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
              borderColor="#ffffff"
              radius={25}
              shadow
              enableHover
              onCardClick={(index, point) => openSection(items[index].id, point)}
            />
          </Suspense>
        )}
      </div>

      {CurrentSection && currentItem && (
        <SectionPage
          transition={TRANSITIONS[currentItem.id]}
          inkOrigin={selection?.origin}
          title={currentItem.title}
          subtitle={currentItem.subtitle}
          showHeading={currentItem.showHeading}
          onClosed={closeSection}
        >
          <CurrentSection />
        </SectionPage>
      )}
    </section>
  )
}
