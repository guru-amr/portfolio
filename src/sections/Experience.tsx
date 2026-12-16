import {Link} from 'react-router-dom'
import {profile} from '../data/profile'
import SectionHeading from '../components/SectionHeading'

export default function Experience() {
  return (
    <section id="experience" className="section wrap">
      <SectionHeading title="Experience" description="Academic projects, independent development, and hackathon collaboration."/>
      <div className="experience-grid">
        <article className="panel experience-card">
          <h3>Backend and full-stack development</h3>
          <p>Built a college printing system with Spring Boot and React. I’m also developing an API change tracker that stores OpenAPI version snapshots in PostgreSQL.</p>
          <Link to="/#portfolio-flex-title">Explore the projects</Link>
        </article>
        <article className="panel experience-card">
          <h3>{profile.award.name}</h3>
          <p>{profile.award.description}</p>
          <Link to="/#portfolio-flex-title">View achievements</Link>
        </article>
      </div>
    </section>
  )
}
