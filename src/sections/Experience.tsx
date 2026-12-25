import { useEffect, useState } from 'react'
import { Briefcase, RotateCcw } from 'lucide-react'
import { experience } from '../data/experience'
import './Experience.css'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

export default function Experience() {
  const [unrolled, setUnrolled] = useState(() => prefersReducedMotion())

  useEffect(() => {
    if (prefersReducedMotion()) return undefined
    // Start tightly rolled, then unroll live right as the boat unveils Experience.
    const timer = window.setTimeout(() => setUnrolled(true), 880)
    return () => window.clearTimeout(timer)
  }, [])

  const toggleScroll = () => setUnrolled(prev => !prev)

  return (
    <section id="experience" className="exp-scroll-page" aria-label="Experience">
      <div className="exp-scroll-desk" aria-hidden="true" />

      <div className="exp-scroll-wrap">
        <article className={`exp-scroll experience-card${unrolled ? ' is-open' : ''}`}>
          {/* Real hand-painted top rolled parchment & carved wooden knobs */}
          <img
            className="exp-scroll__roller-img exp-scroll__roller-img--top"
            src="/images/exp-scroll-top.png"
            alt=""
            draggable={false}
          />

          {/* Middle weathered tea-stained parchment unrolling smoothly between the rollers */}
          <div className="exp-scroll__body-wrap">
            <div className="exp-scroll__body-clip">
              <div className="exp-scroll__paper">
                <div className="exp-scroll__content">
                  <header className="exp-scroll__header">
                    <span className="exp-scroll__eyebrow">
                      <Briefcase size={13} aria-hidden="true" />
                      Chronicle of Work
                    </span>
                    <h2 className="exp-scroll__title">Experience</h2>
                    <div className="exp-scroll__ornament" aria-hidden="true">
                      <span />
                      <em>❖</em>
                      <span />
                    </div>
                  </header>

                  <div className="exp-scroll__entries">
                    {experience.map((item) => (
                      <section
                        key={`${item.company}-${item.role}`}
                        className="exp-scroll__entry"
                      >
                        <div className="exp-scroll__entry-top">
                          <div>
                            <p className="exp-scroll__company">
                              {item.company} · {item.location}
                            </p>
                            <h3 className="exp-scroll__role">{item.role}</h3>
                          </div>
                          <span className="exp-scroll__period">{item.period}</span>
                        </div>

                        <ul className="exp-scroll__list">
                          {item.highlights.map((highlight) => (
                            <li key={highlight}>{highlight}</li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>

                  <div className="exp-scroll__seal" aria-hidden="true">
                    <span>✦</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Real hand-painted bottom rolled parchment & carved wooden knobs */}
          <img
            className="exp-scroll__roller-img exp-scroll__roller-img--bottom"
            src="/images/exp-scroll-bottom.png"
            alt=""
            draggable={false}
          />
        </article>

        <button type="button" className="exp-scroll-toggle" onClick={toggleScroll}>
          <RotateCcw size={13} aria-hidden="true" />
          {unrolled ? 'Roll up scroll' : 'Unroll scroll'}
        </button>
      </div>
    </section>
  )
}
