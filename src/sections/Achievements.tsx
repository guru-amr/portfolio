import {Trophy} from 'lucide-react'
import {profile} from '../data/profile'
import SectionHeading,{Reveal} from '../components/SectionHeading'
import Certifications from './Certifications'
export default function Achievements(){return <section id="achievements" className="section section-band"><div className="wrap"><SectionHeading label="04 / ACHIEVEMENTS" title="Milestones That Matter"/><Reveal depth className="award-panel"><div className="trophy"><Trophy size={55} strokeWidth={1.25}/></div><div><p className="eyebrow">FIRST PLACE</p><h3>{profile.award.name}</h3><p className="award-host">{profile.award.host}</p><p>{profile.award.description}</p></div></Reveal><Certifications/></div></section>}
