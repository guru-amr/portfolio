import {profile} from '../data/profile'
import {projects} from '../data/projects'
import {verifiedRepositories} from '../data/repositories'
export type Repository={name:string;html_url:string;language:string|null;description:string|null;private:boolean}

export async function getRepositories(signal:AbortSignal){
  const results=await Promise.allSettled(projects.map(async ({repo})=>{
    const response=await fetch('https://api.github.com/repos/'+profile.githubUsername+'/'+repo,{signal})
    if(response.status===404)return null
    if(!response.ok)throw new Error('GitHub currently unavailable')
    const project:Repository=await response.json()
    return project.private?null:project
  }))
  const repositories=results.flatMap((result,index)=>{
    const fallback=verifiedRepositories.find(repo=>repo.name.toLowerCase()===projects[index].repo.toLowerCase())
    if(result.status==='rejected')return fallback?[fallback]:[]
    return result.value?[{...result.value,description:result.value.description??fallback?.description??null}]:[]
  })
  return {repositories,error:results.some(result=>result.status==='rejected')}
}
