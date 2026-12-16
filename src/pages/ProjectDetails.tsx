
import {useParams} from 'react-router-dom'
import {ArrowLeft,ArrowRight} from 'lucide-react'
import {projects} from '../data/projects'
import Button from '../components/Button'
import {RepositoryLink} from '../components/ProjectCard'
import ProjectPreview from '../assets/projects/ProjectPreview'
import NotFound from './NotFound'
export default function ProjectDetails(){
  const {slug}=useParams()
  const project=projects.find(item=>item.slug===slug)

  if(!project)return <NotFound/>
  const groups=[['Implemented',project.features],['In development',project.developing],['Planned',project.planned]] as const
  return <article className="wrap detail"><Button to="/#projects" variant="text"><ArrowLeft size={16}/> All projects</Button><header><p className="eyebrow">CASE STUDY / {project.category}</p><h1>{project.title}</h1><p>{project.description}</p><div className="actions"><span className="status">{project.status}</span><RepositoryLink project={project}/></div></header><ProjectPreview project={project}/><div className="detail-body"><section><h2>Workflow</h2><ol className="workflow">{project.workflow.map((step,index)=><li key={step}>{index>0&&<ArrowRight size={16} aria-hidden="true"/>}{step}</li>)}</ol></section>{project.details.map(([heading,content])=><section key={heading}><h2>{heading}</h2><p>{content}</p></section>)}<div className="detail-features">{groups.map(([label,items])=>items&&<section key={label} className="panel"><h2>{label}</h2><ul className="feature-list">{items.map(item=><li key={item}>{item}</li>)}</ul></section>)}</div><section><h2>Technology stack</h2><ul className="tags">{project.stack.map(item=><li key={item}>{item}</li>)}</ul></section></div></article>
}
