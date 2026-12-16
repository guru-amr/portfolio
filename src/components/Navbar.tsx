import {useEffect,useRef,useState} from 'react'
import {useLocation} from 'react-router-dom'
import {Menu,X} from 'lucide-react'
import {ResumeButton} from './Button'
export default function Navbar(){
  const {pathname}=useLocation()
  const [open,setOpen]=useState(false)
  const [scrolled,setScrolled]=useState(false)
  const toggle=useRef<HTMLButtonElement>(null)
  useEffect(()=>{
    const update=()=>setScrolled(scrollY>20)
    update()
    window.addEventListener('scroll',update,{passive:true})
    return ()=>window.removeEventListener('scroll',update)
  },[])
  return <header className={'header'+(scrolled||open||pathname!=='/'?' header--solid':'')} onKeyDown={event=>{if(event.key==='Escape'&&open){setOpen(false);toggle.current?.focus()}}}>
    <div className="wrap nav"><div className="nav-resume"><ResumeButton/></div><button type="button" className="menu-toggle" ref={toggle} onClick={()=>setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open?'Close navigation':'Open navigation'}>{open?<X/>:<Menu/>}</button></div>
    <nav className="wrap mobile-nav" id="mobile-nav" aria-label="Mobile navigation" hidden={!open}><ResumeButton/></nav>
  </header>
}
