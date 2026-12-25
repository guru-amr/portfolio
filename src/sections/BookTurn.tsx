import { useLayoutEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import gsap from 'gsap'

type Props = {
  front: ReactNode
  back: ReactNode
  backwards: boolean
  onFinish: () => void
}

// Each strip shows a window onto the same typeset page. Integrating the
// tangent from the binding out keeps the paper length fixed as it bends.
const STRIPS = 14
const { PI, sin, cos } = Math

export default function BookTurn({ front, back, backwards, onFinish }: Props) {
  const paper = useRef<HTMLDivElement>(null)
  const shadow = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const sheet = paper.current!
    const cast = shadow.current!
    const strips = Array.from(sheet.children) as HTMLElement[]
    const shades = sheet.querySelectorAll<HTMLElement>('.book-turn__shade')
    // A single page only travels as far as the upright position.
    const single = window.matchMedia('(max-width: 800px)').matches
    const motion = { progress: backwards ? 1 : 0 }

    function draw() {
      const turn = single ? motion.progress / 2 : motion.progress
      const arc = PI * turn
      const lift = sin(arc)
      // The outer edge lifts first, then trails the spine and rolls down.
      const curl = lift * (2.05 - 4 * (1 - turn) ** 4)
      let x = 0
      let z = 0
      for (let i = 0; i < STRIPS; i++) {
        const u = (i + 0.5) / STRIPS
        const angle = arc + curl * (0.5 - u) + 0.23 * lift * sin(PI * u)
        const tilt = -0.065 * lift * u
        strips[i].style.transform =
          `translate3d(${x * 100}%, ${-3.25 * lift * (i / STRIPS) ** 2}cqw, ${z * 100 / STRIPS}cqw) ` +
          `rotateY(${-angle}rad) skewY(${tilt}rad)`
        x += cos(angle)
        z += sin(angle)
      }
      shades.forEach(shade => { shade.style.opacity = String(lift) })
      cast.style.transform = `translateX(${(x / STRIPS) * 100 + 12 * lift}%)`
      cast.style.opacity = String(0.7 * Math.sqrt(sin(PI * motion.progress)))
    }

    draw()
    const tween = gsap.to(motion, {
      progress: backwards ? 0 : 1,
      duration: single ? 0.68 : 0.94,
      ease: 'power1.inOut',
      onUpdate: draw,
      onComplete: onFinish,
    })
    return () => { tween.kill() }
  }, [backwards, onFinish])

  return (
    <div className="book-turn" aria-hidden="true" inert>
      <div className="book-turn__shadow"><div ref={shadow} /></div>
      <div className="book-turn__paper" ref={paper} style={{ '--strips': STRIPS } as React.CSSProperties}>
        {Array.from({ length: STRIPS }, (_, i) => (
          <div key={i} className="book-turn__strip" style={{ '--i': i } as React.CSSProperties}>
            <div className="book-turn__side">
              <div className="book-page book-page--right">
                {front}
                <div className="book-turn__shade" />
              </div>
            </div>
            <div className="book-turn__side book-turn__side--back">
              <div className="book-page book-page--left">
                {back}
                <div className="book-turn__shade" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
