import Hero from '../sections/Hero'
import PortfolioCarousel from '../components/PortfolioCarousel'
import './Home.css'

export default function Home({revealed=true,showLanyard=revealed}:{revealed?:boolean;showLanyard?:boolean}){
  return <div className="portfolio">
    <Hero revealed={revealed} showLanyard={showLanyard}/>
    <PortfolioCarousel/>
  </div>
}
