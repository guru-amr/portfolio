import {Suspense,lazy,useEffect,useState} from 'react'
import {Route,Routes,useLocation} from 'react-router-dom'
import Footer from './components/Footer'
import ScrollProgress from './components/ScrollProgress'
import Home from './pages/Home'
import Intro from './components/intro/Intro'
import {projects} from './data/projects'
const Details=lazy(()=>import('./pages/ProjectDetails'))
const NotFound=lazy(()=>import('./pages/NotFound'))
const INTRO_SEEN_KEY='portfolio-intro-seen'

function shouldPlayIntro(){
  if(window.location.pathname!=='/') return false
  try{
    return window.sessionStorage.getItem(INTRO_SEEN_KEY)!=='1'
  }catch{
    return true
  }
}

export default function App(){
  const {pathname,hash}=useLocation()
  const [introVisible,setIntroVisible]=useState(shouldPlayIntro)
  const [revealed,setRevealed]=useState(()=>!introVisible)
  const [lanyardStarted,setLanyardStarted]=useState(()=>!introVisible)

  useEffect(()=>{
    if(hash){
      const frame=requestAnimationFrame(()=>document.getElementById(hash.slice(1))?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}))
      return ()=>cancelAnimationFrame(frame)
    }
    window.scrollTo({top:0,behavior:'instant'})
  },[pathname,hash])

  useEffect(()=>{
    const project=projects.find(item=>pathname==='/projects/'+item.slug)
    document.title=project?project.name+' | Gururajasekar P':'Gururajasekar P | Java Backend Developer'
  },[pathname])

  // Keep the landing page still and unscrollable while the intro plays, and
  // warm the Lanyard chunk so the ID card can drop in the moment we reveal.
  useEffect(()=>{
    if(!introVisible) return
    try{
      window.sessionStorage.setItem(INTRO_SEEN_KEY,'1')
    }catch{
      // Ignore storage errors (e.g. restricted browsing contexts).
    }
    void import('./components/Lanyard')
    const previousOverflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    window.scrollTo({top:0,behavior:'instant'})
    return ()=>{document.body.style.overflow=previousOverflow}
  },[introVisible])

  const finishIntro=()=>{
    setIntroVisible(false)
    setRevealed(true)
    setLanyardStarted(true)
  }

  return <>
    {introVisible&&<Intro onMidStart={()=>setLanyardStarted(true)} onExitStart={()=>setRevealed(true)} onDone={finishIntro}/>}
    <div className="site-shell" inert={introVisible}>
      <a className="skip" href="#main">Skip to content</a>
      <ScrollProgress/>
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<p className="wrap route-message" role="status">Loading case study…</p>}>
          <Routes>
            <Route path="/" element={<Home revealed={revealed} showLanyard={lanyardStarted}/>}/>
            <Route path="/projects/:slug" element={<Details/>}/>
            <Route path="*" element={<NotFound/>}/>
          </Routes>
        </Suspense>
      </main>
      <Footer/>
    </div>
  </>
}
