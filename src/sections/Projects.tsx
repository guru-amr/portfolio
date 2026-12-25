import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BookX,
  ChevronLeft,
  ChevronRight,
  Code2,
  Cpu,
  Layers,
  Workflow,
  X,
} from 'lucide-react'
import { projects } from '../data/projects'
import type { Project } from '../data/projects'
import { RepositoryLink } from '../components/ProjectCard'
import BookTurn from './BookTurn'
import './Projects.css'

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']

const ACCENTS: Record<string, string> = {
  arcade: '#a84708',
  'api-change-radar': '#285469',
  'ai-skill-matcher': '#663650',
  'ondc-vendor-platform': '#8a2f24',
  'smart-resource-allocation': '#2e5a50',
}

const ICONS: Record<string, typeof Code2> = {
  arcade: Layers,
  'api-change-radar': Workflow,
  'ai-skill-matcher': Cpu,
  'ondc-vendor-platform': BookOpen,
  'smart-resource-allocation': Code2,
}

type BookState = 'closed' | 'opening' | 'open' | 'closing'

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function LeatherCoverFront({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      className="book-cover-front"
      onClick={onOpen}
      aria-label="Open Selected Works project book"
    >
      <span className="book-cover-spine" aria-hidden="true">
        <span /><span /><span /><span /><span />
      </span>
      <span className="book-cover-frame">
        <span className="book-tooling" aria-hidden="true">
          <i /><i /><i /><i />
        </span>
        <span className="book-cover-volume">Engineering Archive</span>
        <span className="book-cover-compass" aria-hidden="true" />
        <span className="book-cover-title">Selected<br />Works</span>
        <span className="book-cover-count">Vol. I &ensp;·&ensp; {projects.length} Case Studies</span>
        <span className="book-cover-rule" aria-hidden="true">✦</span>
        <span className="book-cover-author">Gururajasekar P</span>
        <span className="book-cover-prompt">
          Open book <ArrowRight size={15} aria-hidden="true" />
        </span>
      </span>
      <span className="book-cover-sheen" aria-hidden="true" />
    </button>
  )
}

function LeftPageContent({ index }: { index: number }) {
  const project = projects[index]
  const Icon = ICONS[project.slug] || Code2
  return (
    <div className="book-page-inner">
      <div className="book-page__running">
        <span>Chapter {ROMAN[index] ?? index + 1}</span>
        <span>{project.category}</span>
      </div>

      <div className="book-plate">
        <div className="book-plate__frame" style={{ '--plate-accent': ACCENTS[project.slug] } as React.CSSProperties}>
          <span className="book-tooling" aria-hidden="true">
            <i /><i /><i /><i />
          </span>
          <span className="book-plate__roman">{ROMAN[index] ?? index + 1}</span>
          <div className="book-plate__emblem">
            <Icon size={36} strokeWidth={1.3} aria-hidden="true" />
          </div>
          <h3 className="book-plate__name">{project.name}</h3>
          <span className="book-plate__status">{project.status}</span>
        </div>
        <p className="book-plate__caption">Plate {ROMAN[index] ?? index + 1} &ensp;·&ensp; Select either page for the full case study</p>
      </div>

      <div className="book-stack">
        <span className="book-stack__label">Technology stack</span>
        <p>{project.stack.join('  ·  ')}</p>
      </div>
      <span className="book-folio">{String(index * 2 + 1).padStart(2, '0')}</span>
    </div>
  )
}

function RightPageContent({ index, visible = true, onDetail }: {
  index: number
  visible?: boolean
  onDetail?: () => void
}) {
  const project = projects[index]
  return (
    <div
      className="book-page-inner"
      style={{
        '--ink-accent': ACCENTS[project.slug],
        visibility: visible ? undefined : 'hidden',
      } as React.CSSProperties}
    >
      <div className="book-page__running">
        <span>Selected Works</span>
        <span>Chapter {ROMAN[index] ?? index + 1}</span>
      </div>
      <div className="book-entry">
        <p className="book-entry__eyebrow">{project.category}</p>
        <h2 className="book-entry__title">{project.title}</h2>
        <p className="book-entry__desc">{project.description}</p>

        <div className="book-entry__workflow">
          <span className="book-stack__label">Workflow</span>
          <ol>
            {project.workflow.slice(0, 4).map((step, i) => (
              <li key={step}>
                <span className="book-step-num">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="book-entry__mobile">
          <span className="book-stack__label">{project.status}</span>
          {project.stack.join(' · ')}
        </div>
        <button
          type="button"
          className="book-read-btn"
          aria-label={`Read full details for ${project.name}`}
          onClick={onDetail}
        >
          Read full details <ArrowRight size={16} aria-hidden="true" />
        </button>
      </div>
      <span className="book-folio">{String(index * 2 + 2).padStart(2, '0')}</span>
    </div>
  )
}

function ProjectDetailFolio({
  project,
  index,
  onClose,
}: {
  project: Project
  index: number
  onClose: () => void
}) {
  const accent = ACCENTS[project.slug] || '#9a3412'
  const groups = [
    ['Implemented', project.features],
    ['In development', project.developing],
    ['Planned', project.planned],
  ] as const

  // Intercept Escape in capture phase so closing the dossier doesn't close SectionPage.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopImmediatePropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  return (
    <div
      className="dossier-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={`${project.title} details`}
      onClick={onClose}
    >
      <article
        className="dossier-sheet"
        style={{ '--dossier-accent': accent } as React.CSSProperties}
        onClick={e => e.stopPropagation()}
      >
        <div className="dossier-sheet__bar">
          <button type="button" className="dossier-back" onClick={onClose}>
            <ArrowLeft size={15} aria-hidden="true" />
            Back to book
          </button>
          <span className="dossier-chapter">
            Chapter {ROMAN[index] ?? index + 1} · {project.category}
          </span>
          <button
            type="button"
            className="dossier-close"
            onClick={onClose}
            aria-label="Close project details"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="dossier-sheet__body">
          <header className="dossier-header">
            <div className="dossier-meta">
              <span className={`book-status${project.developing ? ' is-dev' : ''}`}>
                {project.status}
              </span>
              <RepositoryLink project={project} />
            </div>
            <h2>{project.title}</h2>
            <p className="dossier-lead">{project.description}</p>
          </header>

          <section className="dossier-block">
            <h3>Workflow</h3>
            <ol className="dossier-workflow">
              {project.workflow.map((step, i) => (
                <li key={step}>
                  {i > 0 && <ArrowRight size={14} className="dossier-arrow" aria-hidden="true" />}
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <div className="dossier-narrative">
            {project.details.map(([heading, content]) => (
              <section key={heading} className="dossier-block">
                <h3>{heading}</h3>
                <p>{content}</p>
              </section>
            ))}
          </div>

          <div className="dossier-groups">
            {groups.map(([label, items]) =>
              items ? (
                <section key={label} className="dossier-card">
                  <h3>{label}</h3>
                  <ul>
                    {items.map(item => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </section>
              ) : null
            )}
          </div>

          <section className="dossier-block">
            <h3>Technology Stack</h3>
            <div className="book-stack__list">
              {project.stack.map(item => (
                <span key={item} className="book-stack__tag book-stack__tag--lg">
                  {item}
                </span>
              ))}
            </div>
          </section>
        </div>
      </article>
    </div>
  )
}

export default function Projects() {
  const book = useRef<HTMLDivElement>(null)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const [bookState, setBookState] = useState<BookState>('closed')
  const [pageIndex, setPageIndex] = useState(0)
  const [target, setTarget] = useState<number | null>(null)
  const [showDetail, setShowDetail] = useState(false)
  const open = bookState === 'open'
  const ready = open && target === null && !showDetail
  const total = projects.length

  // Follow the actual CSS transition, including cancellation and reduced motion.
  useLayoutEffect(() => {
    if (bookState !== 'opening' && bookState !== 'closing') return
    const swing = book.current?.getAnimations()[0]
    let active = true
    const settle = () => {
      if (active) setBookState(bookState === 'opening' ? 'open' : 'closed')
    }
    if (swing) swing.finished.then(settle, settle)
    else settle()
    return () => { active = false }
  }, [bookState])

  const openBook = () => setBookState(prefersReducedMotion() ? 'open' : 'opening')
  const closeBook = () => setBookState(prefersReducedMotion() ? 'closed' : 'closing')

  const goToPage = useCallback((index: number) => {
    if (!ready || index < 0 || index >= total || index === pageIndex) return
    if (prefersReducedMotion()) setPageIndex(index)
    else setTarget(index)
  }, [ready, pageIndex, total])

  const finishTurn = useCallback(() => {
    if (target !== null) setPageIndex(target)
    setTarget(null)
  }, [target])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (showDetail || e.altKey || e.ctrlKey || e.metaKey) return
      if (bookState === 'closed' && (e.key === 'ArrowRight' ||
        (e.key === 'Enter' && e.target === document.body))) {
        openBook()
      } else if (e.key === 'ArrowRight') goToPage(pageIndex + 1)
      else if (e.key === 'ArrowLeft') goToPage(pageIndex - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [bookState, goToPage, pageIndex, showDetail])

  // The exposed pages sit below the turning sheet. Its reverse is the
  // destination's left page, irrespective of which way we play the turn.
  const leftIndex = Math.min(pageIndex, target ?? pageIndex)
  const rightIndex = Math.max(pageIndex, target ?? pageIndex)
  const progress = (target ?? pageIndex) / Math.max(1, total - 1)

  return (
    <section id="projects" className="projects-book-section" aria-label="Projects Archive Book">
      <div className="projects-book-stage" inert={showDetail}>
        <div
          ref={book}
          className={`projects-book is-${bookState}`}
          style={{
            '--left-stack': `${4 + progress * 9}px`,
            '--right-stack': `${13 - progress * 9}px`,
          } as React.CSSProperties}
          onTouchStart={event => {
            const finger = event.touches[0]
            touch.current = ready && event.touches.length === 1
              ? { x: finger.clientX, y: finger.clientY } : null
          }}
          onTouchEnd={event => {
            if (!touch.current) return
            const finger = event.changedTouches[0]
            const dx = finger.clientX - touch.current.x
            const dy = finger.clientY - touch.current.y
            touch.current = null
            if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) {
              goToPage(pageIndex + (dx < 0 ? 1 : -1))
            }
          }}
        >
          <div className="book-board book-board--right" inert={!ready}>
            <div className="book-page book-page--right">
              {/* Share a grid cell so the longest chapter sets the height for every turn. */}
              {projects.map((project, index) => (
                <RightPageContent
                  key={project.slug}
                  index={index}
                  visible={index === rightIndex}
                  onDetail={() => setShowDetail(true)}
                />
              ))}
              {pageIndex < total - 1 && (
                <button
                  type="button"
                  className="book-dogear book-dogear--right"
                  onClick={() => goToPage(pageIndex + 1)}
                  aria-label="Turn to next project"
                />
              )}
            </div>
            <span className="book-cover-shadow" aria-hidden="true" />
          </div>

          <div className="book-hinge">
            <div className="book-cover" inert={bookState !== 'closed'}>
              <LeatherCoverFront onOpen={openBook} />
            </div>
            <div className="book-board book-board--left" inert={!ready}>
              <div className="book-page book-page--left">
                <LeftPageContent index={leftIndex} />
                <button
                  type="button"
                  className="book-plate-link"
                  aria-label={`Open full details for ${projects[leftIndex].name}`}
                  onClick={() => setShowDetail(true)}
                />
                {pageIndex > 0 && (
                  <button
                    type="button"
                    className="book-dogear book-dogear--left"
                    onClick={() => goToPage(pageIndex - 1)}
                    aria-label="Turn to previous project"
                  />
                )}
              </div>
            </div>
          </div>
          <div className="projects-book__ribbon" aria-hidden="true" />
          {target !== null && (
            <BookTurn
              front={<RightPageContent index={leftIndex} />}
              back={<LeftPageContent index={rightIndex} />}
              backwards={target < pageIndex}
              onFinish={finishTurn}
            />
          )}
        </div>

        <nav className={`projects-book-controls${open ? ' is-visible' : ''}`} aria-label="Book navigation" inert={!open}>
          <button type="button" className="book-nav-btn book-close" onClick={closeBook}
            disabled={!ready} aria-label="Close project book">
            <BookX size={16} aria-hidden="true" />
            <span>Close</span>
          </button>
          <button type="button" className="book-nav-btn" onClick={() => goToPage(pageIndex - 1)}
            disabled={!ready || pageIndex === 0} aria-label="Previous project page">
            <ChevronLeft size={18} aria-hidden="true" />
            <span>Prev</span>
          </button>
          <div className="book-chapters">
            {projects.map((project, i) => (
              <button
                key={project.slug}
                type="button"
                aria-current={i === pageIndex ? 'page' : undefined}
                className="book-chapter-tab"
                onClick={() => goToPage(i)}
                disabled={!ready}
                title={project.name}
                aria-label={`Chapter ${i + 1}, ${project.name}`}
              >
                {ROMAN[i] ?? i + 1}
              </button>
            ))}
          </div>
          <button type="button" className="book-nav-btn" onClick={() => goToPage(pageIndex + 1)}
            disabled={!ready || pageIndex === total - 1} aria-label="Next project page">
            <span>Next</span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </nav>
      </div>

      {showDetail && (
        <ProjectDetailFolio
          project={projects[pageIndex]}
          index={pageIndex}
          onClose={() => setShowDetail(false)}
        />
      )}
    </section>
  )
}
