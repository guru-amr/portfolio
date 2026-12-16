import {useEffect,useRef} from 'react'
export default function RainEffect(){
  const ref=useRef<HTMLDivElement>(null)
  useEffect(()=>{
    const element=ref.current
    if(!element)return
    const observer=new IntersectionObserver(([entry])=>element.parentElement?.toggleAttribute('data-visible',entry.isIntersecting))
    observer.observe(element)
    return ()=>observer.disconnect()
  },[])
  return <div className="rain" ref={ref} aria-hidden="true">{Array.from({length:19},(_,index)=><i key={index} style={{left:(index*37%101)+'%',animationDelay:-(index%9)*.42+'s',animationDuration:(1.3+index%7*.24)+'s'}}/>)}</div>
}