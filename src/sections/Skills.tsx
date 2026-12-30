import SectionHeading from '../components/SectionHeading'
import SkillCard from '../components/SkillCard'
import { skills } from '../data/skills'
export default function Skills() { return <section id="skills" className="section section-band skills"><div className="wrap"><SectionHeading title="Technologies I Work With" /><div className="skill-grid">{skills.map(([title, ...items], index) => <SkillCard key={title} index={index} title={title} items={items} />)}</div></div></section> }
