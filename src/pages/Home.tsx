import Hero from '../sections/Hero'
import PortfolioCarousel from '../components/PortfolioCarousel'
import './Home.css'

export default function Home({revealed=true}:{revealed?:boolean}){
  return <div className="portfolio">
    <Hero revealed={revealed}/>
    <PortfolioCarousel/>
  </div>
}
