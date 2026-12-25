// Mêmes champs que backend/app/schemas.py. Les dates sont au format « AAAA-MM-JJ ».
export interface Profile {
  full_name: string
  headline: string
  availability?: string | null
  bio: string
  location: string | null
  email: string | null
  linkedin_url: string | null
  github_url: string | null
}

export interface Experience {
  company: string
  role: string
  start_date: string
  end_date: string | null
  description: string | null
}

export interface Education {
  school: string
  degree: string
  start_date: string | null
  end_date: string | null
}

export interface Project {
  slug: string
  title: string
  summary: string
  context: string | null
  role: string | null
  details: string | null
  results: string | null
  learnings: string | null
  stack: string[]
  repo_url: string | null
  demo_url: string | null
  image: string | null
  diagram: string | null
  featured: boolean
}

export interface Certification {
  name: string
  issuer: string
  obtained_on: string | null
}

export interface Cv {
  profile: Profile
  experiences: Experience[]
  education: Education[]
  projects: Project[]
  skills: Record<string, string[]>
  certifications: Certification[]
}

/** Corps de POST /api/contact (ContactIn). `website` est le champ piège : vide pour un humain. */
export interface ContactMessage {
  name: string
  email: string
  message: string
  website: string
}

/** Réponse de GET /health (backend/app/routers/health.py). */
export interface Health {
  status: string
  environment: string
  version: string
  db: string
}
