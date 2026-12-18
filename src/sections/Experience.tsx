import {experience} from '../data/experience'
import SectionHeading, {Reveal} from '../components/SectionHeading'

export default function Experience() {
  return (
    <section id="experience" className="section wrap">
      <SectionHeading title="Experience" description="Software development internship and industry experience."/>
      <div className="experience-grid">
        {experience.map((item) => (
          <Reveal key={`${item.company}-${item.role}`}>
            <article className="panel experience-card">
              <div className="experience-header">
                <div>
                  <p className="experience-company">{item.company}, {item.location}</p>
                  <h3>{item.role}</h3>
                </div>
                <span className="status">{item.period}</span>
              </div>
              <ul className="feature-list">
                {item.highlights.map((highlight) => (
                  <li key={highlight}>{highlight}</li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}
