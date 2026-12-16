import {ArrowUp} from 'lucide-react'
import {Link} from 'react-router-dom'
import Socials from './Socials'
import {profile} from '../data/profile'
export default function Footer(){return <footer className="footer"><div className="wrap footer-inner"><div className="footer-brand"><img src="/favicon.svg" width="40" height="40" alt="GP"/><div><strong>{profile.name}</strong><p>Designed and developed by {profile.name}.</p></div></div><Socials/><Link className="top-link" to="/#home" onClick={()=>window.scrollTo({top:0})}><ArrowUp size={16}/> Back to top</Link><small>© {new Date().getFullYear()} {profile.name}</small></div></footer>}