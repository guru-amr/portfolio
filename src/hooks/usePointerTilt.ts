import type {PointerEvent} from 'react'
import {useReducedMotion} from 'motion/react'

export function usePointerTilt(angle:number){
  const reduced = useReducedMotion()

  function reset(event:PointerEvent<HTMLElement>){
    event.currentTarget.style.removeProperty('--tilt-x')
    event.currentTarget.style.removeProperty('--tilt-y')
  }

  return {
    onPointerMove(event:PointerEvent<HTMLElement>){
      if(reduced || event.pointerType!=='mouse')return
      const {left,top,width,height} = event.currentTarget.getBoundingClientRect()
      const x = (event.clientX-left)/width-.5
      const y = (event.clientY-top)/height-.5
      event.currentTarget.style.setProperty('--tilt-x',`${-y*angle*2}deg`)
      event.currentTarget.style.setProperty('--tilt-y',`${x*angle*2}deg`)
    },
    onPointerLeave:reset,
    onPointerCancel:reset,
  }
}
