import {lazy, Suspense} from 'react'
import {ArrowUpRight} from 'lucide-react'
import {Link} from 'react-router-dom'
import {profile} from '../data/profile'
import {ResumeButton} from '../components/Button'
import './Hero.css'

const Lanyard = lazy(() => import('../components/Lanyard'))

export default function Hero({revealed=true,showLanyard=revealed}:{revealed?:boolean;showLanyard?:boolean}){
  return <section id="home" className={revealed?'landing landing--revealed':'landing'}>
    <div className="wrap landing-layout">
      <div className="landing-copy">
        <p className="landing-label">Computer Science Undergraduate</p>
        <h1>Gururajasekar <span>P</span></h1>
        <p className="landing-title">{profile.title}</p>
        <p className="landing-summary">{profile.introduction}</p>
        <div className="landing-actions">
          <Link className="landing-primary" to="/#portfolio-flex-title">Explore portfolio <ArrowUpRight size={18}/></Link>
          <ResumeButton/>
        </div>
      </div>
      <div className="landing-lanyard">
        <Suspense fallback={null}>
          <Lanyard
            frontImage="/images/lanyard-card.jpg"
            imageFit="cover"
            cardColor="#ffffff"
            orientation="portrait"
            finish="glossy"
            cornerRadius={0.3}
            size={0.6}
            anchor="center"
            strapLength={0.5}
            strapColor="#111111"
            strapWidth={0.65}
            metal="silver"
            gravity={1}
            damping={0.5}
            elasticity={0.5}
            breeze={0.5}
            interactive
            intro
            paused={!showLanyard}
          />
        </Suspense>
      </div>
    </div>
  </section>
}
