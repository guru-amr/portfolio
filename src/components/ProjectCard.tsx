import {ArrowUpRight,Github} from 'lucide-react'
import type {Project} from '../data/projects'
import {useGitHub} from '../hooks/useGitHub'
import Button from './Button'
import ProjectPreview from '../assets/projects/ProjectPreview'
export function RepositoryLink({project}:{project:Project}){
  const {repos}=useGitHub()
  const repo=repos.find(item=>item.name.toLowerCase()===project.repo.toLowerCase())
  return repo?<Button href={repo.html_url} variant="secondary"><Github size={16}/> GitHub</Button>:null
}
export default function ProjectCard({project}:{project:Project}){return <article className="project-row">
  <div className="project-print"><div className="project-print-face"><ProjectPreview project={project}/></div></div>
  <div className="project-copy"><div className="project-meta"><span>{project.category}</span><span className={'status '+(project.developing?'status--development':'')}>{project.status}</span></div><h3>{project.title}</h3><p>{project.description}</p><ul className="feature-list">{project.features.slice(0,4).map(feature=><li key={feature}>{feature}</li>)}</ul><ul className="tags">{project.stack.map(item=><li key={item}>{item}</li>)}</ul><div className="actions"><Button to={'/projects/'+project.slug}>View Case Study <ArrowUpRight size={17}/></Button><RepositoryLink project={project}/></div></div>
</article>}
