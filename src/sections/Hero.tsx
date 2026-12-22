import {lazy, Suspense} from 'react'
import {ArrowUpRight} from 'lucide-react'
import {profile} from '../data/profile'
import {ResumeButton} from '../components/Button'
import SpecularButton from '../components/SpecularButton'
import TechText from '../components/TechText'
import './Hero.css'

const Lanyard = lazy(() => import('../components/Lanyard'))

export default function Hero({revealed=true,showLanyard=revealed}:{revealed?:boolean;showLanyard?:boolean}){
  const scrollToPortfolio = () => {
    const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    document.getElementById('portfolio-flex-title')?.scrollIntoView({behavior})
  }

  return <section id="home" className={revealed?'landing landing--revealed':'landing'}>
    <div className="wrap landing-layout">
      <div className="landing-copy">
        <p className="landing-label">Computer Science Undergraduate</p>
        <h1 className="landing-name">
          <span className="sr-only">{profile.name}</span>
          <span className="landing-name-effect" aria-hidden="true">
            <TechText
              text={profile.name}
              fontFamily='"Space Grotesk", sans-serif'
              fontWeight={600}
              fontSize={150}
              reveal="letter"
              dashLength={4}
              dashGap={2}
              specks={15}
              intro="none"
              introDuration={2}
              clickKick
              guides={false}
              letterSpacing={-0.05}
              accentColor="currentColor"
              reach={200}
              softness={0.7}
              lineStyle="dashed"
              strokeWidth={1.5}
              speed={1}
              bounce={0.4}
              selection
              labels
              color="currentColor"
              align="left"
              draggable
              sweep
            />
          </span>
        </h1>
        <p className="landing-title">{profile.title}</p>
        <p className="landing-summary">{profile.introduction}</p>
        <div className="landing-actions">
          <SpecularButton
            className="landing-specular"
            size="md"
            radius={12}
            tint="#0284c7"
            tintOpacity={0.95}
            textColor="#ffffff"
            lineColor="#ffffff"
            baseColor="#0369a1"
            intensity={1}
            idleIntensity={0.35}
            shineSize={10}
            shineFade={34}
            thickness={1.2}
            glow={1}
            followMouse
            proximity={250}
            onClick={scrollToPortfolio}
          >
            Explore portfolio <ArrowUpRight size={18}/>
          </SpecularButton>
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
