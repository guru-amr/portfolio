import {Code2,Server,Database,Layers3,Wrench,Workflow,Users,Terminal} from 'lucide-react'
import {FaJava,FaReact,FaDocker,FaGitAlt,FaGithub,FaHtml5,FaCss3} from 'react-icons/fa'
import {SiSpringboot,SiMysql,SiPostgresql,SiMongodb,SiJavascript,SiPostman,SiSwagger,SiN8N,SiGooglesheets,SiHibernate} from 'react-icons/si'
import {focus} from '../data/skills'
import {Reveal} from './SectionHeading'
const categories=[Code2,Server,Layers3,Database,Wrench,Workflow,Users]
const icons:Record<string,typeof FaJava>={Java:FaJava,'React.js':FaReact,Docker:FaDocker,Git:FaGitAlt,GitHub:FaGithub,HTML5:FaHtml5,CSS3:FaCss3,'Spring Boot':SiSpringboot,MySQL:SiMysql,PostgreSQL:SiPostgresql,MongoDB:SiMongodb,JavaScript:SiJavascript,Postman:SiPostman,'OpenAPI / Swagger':SiSwagger,n8n:SiN8N,'Google Sheets Integration':SiGooglesheets,Hibernate:SiHibernate}
export default function SkillCard({title,items,index}:{title:string;items:readonly string[];index:number}){
  const Category=categories[index]
  return <Reveal className="skill-card panel" depth><Category className="category-icon" size={23}/><h3>{title}</h3><ul className="tags">{items.map(item=>{
    const Icon=icons[item]??Terminal
    return <li key={item} className={focus.includes(item)?'focus':''}><Icon size={14} aria-hidden="true"/>{item}</li>
  })}</ul></Reveal>
}
