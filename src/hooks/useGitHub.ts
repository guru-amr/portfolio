import {createContext,useContext} from 'react'
import type {Repository} from '../services/github'
export const GitHubContext=createContext<{repos:Repository[];loading:boolean;error:boolean}>({repos:[],loading:true,error:false})
export const useGitHub=()=>useContext(GitHubContext)