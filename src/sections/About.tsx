import {useEffect,useRef,useState} from 'react'
import {animate,useInView,useReducedMotion} from 'motion/react'
import {profile} from '../data/profile'
import {projects} from '../data/projects'
import {certifications} from '../data/certifications'
import RefineFrame from '../components/RefineFrame'
import SectionHeading,{Reveal} from '../components/SectionHeading'
function Counter({value,decimals=0,suffix=''}:{value:number;decimals?:number;suffix?:string}){
  const ref=useRef<HTMLElement>(null)
  const seen=useInView(ref,{once:true})
  const reduced=useReducedMotion()
  const [display,setDisplay]=useState(value)
  useEffect(()=>{
    if(!seen||reduced)return
    const animation=animate(0,value,{duration:.8,onUpdate:setDisplay})
    return ()=>animation.stop()
  },[seen,reduced,value])
  return <strong ref={ref}>{(reduced?value:display).toFixed(decimals)}{suffix}</strong>
}
function AboutPortrait() {
  const [status, setStatus] = useState<'queued' | 'complete' | 'error'>('queued')
  const [attempt, setAttempt] = useState(0)
  const src = attempt ? `/images/about-portrait.jpg?retry=${attempt}` : '/images/about-portrait.jpg'

  return (
    <Reveal depth className="portrait">
      <RefineFrame
        key={attempt}
        status={status}
        stageDuration={250}
        showStatus={status === 'error'}
        labels={{ error: 'Portrait unavailable' }}
        onRetry={() => {
          setAttempt(previous => previous + 1)
          setStatus('queued')
        }}
      >
        <img
          className="profile-photo"
          src={src}
          alt={profile.name}
          loading="lazy"
          width="4000"
          height="2252"
          onLoad={() => setStatus('complete')}
          onError={() => setStatus('error')}
        />
      </RefineFrame>
    </Reveal>
  )
}

export default function About(){return <section id="about" className="section wrap about"><AboutPortrait/><div><SectionHeading title="Engineering solutions to everyday problems."/><Reveal className="prose"><p>I’m {profile.name}, a {profile.year} Computer Science and Engineering undergraduate at {profile.college}, Chennai.</p>{profile.about.map(p=><p key={p}>{p}</p>)}</Reveal><div className="stats"><div><Counter value={Number(profile.cgpa)} decimals={2}/><small>CGPA · Semester {profile.semester}</small></div><div><Counter value={projects.length}/><small>Featured projects</small></div><div><Counter value={certifications.length}/><small>Technical certifications</small></div><div><Counter value={1} suffix="st"/><small>Dandelion Hackathon 2026</small></div></div></div></section>}
