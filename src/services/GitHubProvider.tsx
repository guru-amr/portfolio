import {useEffect,useState,type ReactNode} from 'react'
import {verifiedRepositories} from '../data/repositories'
import {GitHubContext} from '../hooks/useGitHub'
import {getRepositories,type Repository} from './github'
export default function GitHubProvider({children}:{children:ReactNode}){
  const [state,setState]=useState<{repos:Repository[];loading:boolean;error:boolean}>({repos:verifiedRepositories,loading:true,error:false})
  useEffect(()=>{
    const controller=new AbortController()
    const timeout=window.setTimeout(()=>{controller.abort();setState({repos:verifiedRepositories,loading:false,error:true})},6500)
    getRepositories(controller.signal).then(({repositories,error})=>{
      if(!controller.signal.aborted){clearTimeout(timeout);setState({repos:repositories,loading:false,error})}
    })
    return ()=>{clearTimeout(timeout);controller.abort()}
  },[])
  return <GitHubContext.Provider value={state}>{children}</GitHubContext.Provider>
}
