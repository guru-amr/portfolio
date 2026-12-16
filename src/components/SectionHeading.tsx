import {motion,useReducedMotion} from 'motion/react'
import type {ReactNode} from 'react'
import {reveal} from '../animations/variants'
export function Reveal({children,className,depth=false}:{children:ReactNode;className?:string;depth?:boolean}){
  const reduced=useReducedMotion()
  if(depth&&!reduced)return <motion.div className={className} initial={{opacity:0,y:24,z:-45,rotateX:11,transformPerspective:950}} whileInView={{opacity:1,y:0,z:0,rotateX:0}} viewport={{once:true,amount:.16}} transition={{duration:.58,ease:[.22,1,.36,1]}}>{children}</motion.div>
  return <motion.div className={className} variants={reveal} initial={reduced?false:'hidden'} whileInView="visible" viewport={{once:true,amount:.12}} transition={{duration:.48}}>{children}</motion.div>
}
export default function SectionHeading({label,title,description}:{label?:string;title:string;description?:string}){return <Reveal className="section-heading">{label&&<p className="eyebrow">{label}</p>}<h2>{title}</h2>{description&&<p>{description}</p>}</Reveal>}
