import {Github as GitHubIcon,ArrowUpRight} from 'lucide-react'
import {profile} from '../data/profile'
import {useGitHub} from '../hooks/useGitHub'
import SectionHeading from '../components/SectionHeading'
import Button from '../components/Button'
export default function GitHub(){
  const {repos,loading,error}=useGitHub()
  return <section className="section section-band" aria-labelledby="github-label"><div className="wrap github-panel"><div id="github-label"><SectionHeading title="Explore My Code"/></div><div className="github-profile"><GitHubIcon size={27}/><strong>@{profile.githubUsername}</strong><Button href={profile.github} variant="secondary">View GitHub Profile <ArrowUpRight size={16}/></Button></div><div aria-live="polite">{loading?<p>Checking public repositories…</p>:error?<p>Some repository information is temporarily unavailable. Visit GitHub to explore the profile.</p>:repos.length===0?<p>No featured repositories are currently visible through the public GitHub API.</p>:null}</div>{repos.length>0&&<div className="repo-grid">{repos.map(repo=><a className="panel repo-card" href={repo.html_url} key={repo.name}><strong>{repo.name} <ArrowUpRight size={15}/></strong>{repo.description&&<p>{repo.description}</p>}{repo.language&&<span>{repo.language}</span>}</a>)}</div>}</div></section>
}