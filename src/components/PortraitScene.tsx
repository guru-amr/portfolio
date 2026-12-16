import {motion,useReducedMotion} from 'motion/react'
import {profile} from '../data/profile'
import {usePointerTilt} from '../hooks/usePointerTilt'
import './PortraitScene.css'

export const portraitUrl = '/images/gururajasekar.jpg'

export default function PortraitScene(){
  const reducedMotion = useReducedMotion()
  const tilt = usePointerTilt(16)

  return <div
    className="portrait-stage"
    {...tilt}
  >
    <motion.div
      className="portrait-entrance"
      initial={reducedMotion?false:{opacity:0,z:-85,rotateY:19}}
      animate={{opacity:1,z:0,rotateY:0}}
      transition={{duration:.72,ease:[.22,1,.36,1]}}
    ><div className="portrait-world">
      <div className="portrait-backplate" aria-hidden="true"/>
      <div className="portrait-frame">
        <div className="portrait-photo">
          <img src={portraitUrl} alt={profile.name} width={1035} height={1035} fetchPriority="high"/>
        </div>
      </div>
    </div></motion.div>
  </div>
}
