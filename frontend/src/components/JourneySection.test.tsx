import { render, screen, waitFor, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import type { Education, Experience } from '../api/types'
import { JourneySection } from './JourneySection'

const experiences: Experience[] = [
  {
    company: 'Entreprise',
    role: 'Ingénieure',
    start_date: '2024-10-01',
    end_date: '2025-07-31',
    description: '- Première mission\n- Seconde mission\nStack : Linux',
  },
]
const education: Education[] = [
  { school: 'Sorbonne Université, Paris', degree: 'Master', start_date: '2025-09-01', end_date: null },
  { school: 'École inconnue', degree: 'Licence', start_date: null, end_date: '2020-07-31' },
]
const renderSection = () =>
  render(<JourneySection experiences={experiences} education={education} />)
const dots = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-reached]')].map((dot) => dot.getAttribute('data-reached'))

it('affiche les expériences avec leurs missions, puis les formations', () => {
  renderSection()
  const jobs = within(screen.getByRole('list', { name: 'Expériences' }))
  expect(jobs.getByText('oct. 2024 – juil. 2025')).toBeVisible()
  expect(jobs.getByText('Première mission')).toBeVisible()
  expect(jobs.getByText('Stack : Linux')).toBeVisible()

  const schools = within(screen.getByRole('list', { name: 'Formations' }))
  expect(schools.getAllByRole('heading').map((h) => h.textContent)).toEqual(['Master', 'Licence'])
})

it('affiche le logo des écoles connues seulement', () => {
  renderSection()
  const logos = screen.getAllByRole('img')
  expect(logos).toHaveLength(1)
  expect(logos[0]).toHaveAccessibleName('Sorbonne Université, Paris')
  expect(logos[0]).toHaveAttribute('src', '/logos/sorbonne.webp')
})

it('avec mouvement réduit, place le personnage immobile à la dernière étape', async () => {
  vi.stubGlobal('matchMedia', () => ({
    matches: true,
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  const { container } = renderSection()
  await waitFor(() => expect(dots(container)).toEqual(['true', 'true', 'true']))
  expect(container.querySelector('.walking-girl')).toHaveAttribute('data-walking', 'false')
})
