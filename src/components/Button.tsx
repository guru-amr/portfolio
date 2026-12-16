import type {ReactNode} from 'react'
import {Link} from 'react-router-dom'
import {Download} from 'lucide-react'
import {hasResume} from '../data/profile'
type Props={children:ReactNode;href?:string;to?:string;onClick?:()=>void;variant?:'primary'|'secondary'|'text';download?:boolean}
export default function Button({children,href,to,onClick,variant='primary',download}:Props){
  const className='button button--'+variant
  if(to)return <Link className={className} to={to}>{children}</Link>
  if(href)return <a className={className} href={href} download={download}>{children}</a>
  return <button className={className} type="button" onClick={onClick}>{children}</button>
}
export function ResumeButton(){return hasResume?<Button href="/resume.pdf" download variant="secondary"><Download size={16}/> Download Resume</Button>:null}