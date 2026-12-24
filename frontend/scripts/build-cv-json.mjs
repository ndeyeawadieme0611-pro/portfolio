// Convertit data/cv.yaml (source unique) en src/data/cv.json (snapshot intégré au site).
// Lancé automatiquement avant `npm run dev`, `npm run build` et `npm test`.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'yaml'

// Champs facultatifs : l'API les renvoie toujours (à null s'ils sont absents du YAML).
// On fait pareil ici pour que le snapshot et l'API aient exactement la même forme.
const PROFILE_DEFAULTS = { location: null, email: null, linkedin_url: null, github_url: null }
const EXPERIENCE_DEFAULTS = { end_date: null, description: null }
const EDUCATION_DEFAULTS = { start_date: null, end_date: null }
const PROJECT_DEFAULTS = {
  context: null,
  role: null,
  details: null,
  results: null,
  learnings: null,
  stack: [],
  repo_url: null,
  demo_url: null,
  image: null,
  diagram: null,
  featured: false,
}
const CERTIFICATION_DEFAULTS = { obtained_on: null }

const withDefaults = (items, defaults) => (items ?? []).map((item) => ({ ...defaults, ...item }))

export function buildCv(yamlText) {
  const cv = parse(yamlText)
  if (!cv?.profile?.full_name || !cv.profile.headline) {
    throw new Error('cv.yaml : profile.full_name et profile.headline sont obligatoires')
  }
  return {
    profile: { ...PROFILE_DEFAULTS, ...cv.profile },
    experiences: withDefaults(cv.experiences, EXPERIENCE_DEFAULTS),
    education: withDefaults(cv.education, EDUCATION_DEFAULTS),
    projects: withDefaults(cv.projects, PROJECT_DEFAULTS),
    skills: cv.skills ?? {},
    certifications: withDefaults(cv.certifications, CERTIFICATION_DEFAULTS),
  }
}

// Exécuté seulement en ligne de commande, pas quand un test importe buildCv.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const source = fileURLToPath(new URL('../../data/cv.yaml', import.meta.url))
  const target = fileURLToPath(new URL('../src/data/cv.json', import.meta.url))
  const cv = buildCv(readFileSync(source, 'utf8'))
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, `${JSON.stringify(cv, null, 2)}\n`)
  console.log(`cv.json généré : ${cv.projects.length} projets, ${cv.experiences.length} expériences.`)
}
