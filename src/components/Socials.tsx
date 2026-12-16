import {Github,Linkedin,Mail} from 'lucide-react'
import {profile} from '../data/profile'
export default function Socials(){return <div className="socials"><a href={profile.github} aria-label="GitHub"><Github size={17}/></a><a href={profile.linkedin} aria-label="LinkedIn"><Linkedin size={17}/></a><a href={'mailto:'+profile.email} aria-label="Email"><Mail size={17}/></a></div>}