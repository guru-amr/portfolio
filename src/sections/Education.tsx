import { useEffect, useRef } from 'react'
import { GraduationCap } from 'lucide-react'
import { education } from '../data/education'
import { profile } from '../data/profile'
import SectionHeading, { Reveal } from '../components/SectionHeading'
export default function Education() {
  const timeline = useRef<HTMLOListElement>(null)
  const progress = useRef<HTMLLIElement>(null)
  useEffect(() => {
    const element = timeline.current
    const line = progress.current
    if (!element || !line) return
    let disposed = false
    let revert: (() => void) | undefined
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || matchMedia('(prefers-reduced-motion: reduce)').matches) return
      observer.disconnect()
      void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
        if (disposed) return
        gsap.registerPlugin(ScrollTrigger)
        const media = gsap.matchMedia()
        media.add('(prefers-reduced-motion: no-preference)', () => {
          gsap.fromTo(line, { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: element, start: 'top 90%', end: 'bottom 60%', scrub: true } })
        })
        revert = () => media.revert()
      }).catch(() => { })
    }, { rootMargin: '350px' })
    observer.observe(element)
    return () => { disposed = true; observer.disconnect(); revert?.() }
  }, [])
  return <section id="education" className="section wrap education"><SectionHeading title="My Academic Journey" /><ol className="timeline" ref={timeline}>{education.map((entry, index) => <li key={entry.title}><div className="timeline-icon"><GraduationCap size={18} /></div><Reveal className="timeline-card panel"><div><h3>{entry.title}</h3>{entry.field && <p>{entry.field}</p>}<p>{entry.school}</p>{index === 0 && <p className="cgpa">CGPA {profile.cgpa} through Semester {profile.semester}</p>}</div><span className="status">{entry.score}</span></Reveal></li>)}<li aria-hidden="true" className="timeline-progress" ref={progress} /></ol></section>
}
