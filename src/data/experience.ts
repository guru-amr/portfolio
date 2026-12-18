export type ExperienceEntry = {
  role: string
  company: string
  location: string
  period: string
  highlights: string[]
}

export const experience: ExperienceEntry[] = [
  {
    role: 'Software Development Intern',
    company: 'ARK Codux Digital',
    location: 'Chennai',
    period: 'Nov 2026 – Present',
    highlights: [
      'Collaborated with a three-member team to develop a multi-tenant pharmacy management system with RESTful APIs, automated inventory tracking, billing, and multi-branch management.',
    ],
  },
]
