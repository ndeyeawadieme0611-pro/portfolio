import { describe, expect, it } from 'vitest'
import { buildCv } from './build-cv-json.mjs'

const PROFILE = 'profile: { full_name: Ada, headline: DevOps }\n'

describe('buildCv', () => {
  it('garde les dates sous forme de texte, comme l’API', () => {
    const cv = buildCv(`${PROFILE}experiences:\n  - { company: X, role: Y, start_date: 2024-10-01 }`)
    expect(cv.experiences[0].start_date).toBe('2024-10-01')
  })

  it('complète les champs facultatifs absents, comme l’API', () => {
    const cv = buildCv(`${PROFILE}projects:\n  - { slug: a, title: A, summary: S }`)
    expect(cv.projects[0]).toMatchObject({ slug: 'a', stack: [], diagram: null, featured: false })
    expect(cv.certifications).toEqual([])
  })

  it('refuse un CV sans nom ni accroche', () => {
    expect(() => buildCv('projects: []')).toThrow(/full_name/)
  })
})
