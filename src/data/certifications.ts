export type Certification = {
  title: string
  issuer: string
  description?: string
  credential?: string
  preview?: string
}

export const certifications: Certification[] = [
  {
    title: 'Database Management Systems',
    issuer: 'NPTEL · IIT Kharagpur',
    description: 'Elite NPTEL Online Certification with 69% consolidated score (Jan–Mar 2026).',
    preview: '/images/certificates/dbms-nptel.jpg',
  },
  {
    title: 'Docker Essentials',
    issuer: 'Cognitive Class · IBM',
    description: 'CO0101EN Developer Introduction powered by IBM Developer Skills Network (Oct 2025).',
    credential: 'https://courses.cognitiveclass.ai/certificates/dee59594171c4fa5b4bb36b0c7433389',
    preview: '/images/certificates/docker-cognitive-class.jpg',
  },
  {
    title: 'Java Spring Framework 101',
    issuer: 'Simplilearn SkillUP',
    description: 'Certificate of Completion in Introduction to Java Spring framework 101 (Oct 2025).',
    preview: '/images/certificates/spring-simplilearn.jpg',
  },
  {
    title: 'MongoDB Basics',
    issuer: 'MongoDB',
    description: 'MongoDB Skill credential for completing MongoDB Basics for Students.',
    preview: '/images/certificates/mongodb-basics.png',
  },
  {
    title: 'PostgreSQL',
    issuer: 'Cursa · AmigosCode',
    description: 'Completed the PostgreSQL by AmigosCode course on Cursa (Feb 2026).',
    preview: '/images/certificates/postgresql-cursa.png',
  },
  {
    title: 'Natural Resources Management',
    issuer: 'NPTEL · IIT Guwahati',
    description: 'Elite NPTEL Online Certification with 85% consolidated score (Jul–Oct 2026).',
    preview: '/images/certificates/nrm-nptel.jpg',
  },
]



