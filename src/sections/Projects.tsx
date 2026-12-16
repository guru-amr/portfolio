import {projects} from '../data/projects'
import ChromaGrid from '../components/ChromaGrid'
import './Projects.css'

const projectImages: Record<string, string> = {
  arcade: '/images/carousel/projects.jpg',
  'api-change-radar': '/images/carousel/projects.jpg',
  'ai-skill-matcher': '/images/carousel/projects.jpg',
  'ondc-vendor-platform': '/images/carousel/projects.jpg',
  'smart-resource-allocation': '/images/carousel/projects.jpg'
};

const chromaItems = projects.map(project => ({
  image: projectImages[project.slug] || '/images/carousel/projects.jpg',
  title: project.name,
  subtitle: project.category,
  url: `/projects/${project.slug}`,
  accent: project.slug === 'arcade' ? '#ffd23f'
    : project.slug === 'api-change-radar' ? '#3fb8ff'
    : project.slug === 'ai-skill-matcher' ? '#a98bff'
    : project.slug === 'ondc-vendor-platform' ? '#ff7eb6'
    : '#ffb27a'
}))

export default function Projects() {
  return (
    <section id="projects" className="section wrap projects-section">
      <div className="project-gallery" role="group" aria-label="Featured projects">
        <ChromaGrid
          items={chromaItems}
          columns={3}
          minCardWidth={130}
          gap={25}
          radius={390}
          aspectRatio="16 / 10"
          cardRadius={40}
          showInfo
          frame={false}
          softness={0.8}
          damping={0.5}
          fadeOut={0.75}
          grayscale={0.8}
          dim={0.33}
          glow={0.4}
          borderGlow={0.2}
          reveal="spotlight"
          theme="dark"
          className="projects-chroma"
        />
      </div>
    </section>
  )
}
