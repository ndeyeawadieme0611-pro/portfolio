import { render, screen, within } from '@testing-library/react'
import { expect, it } from 'vitest'
import { SkillsSection } from './SkillsSection'

it('affiche une carte par catégorie avec toutes ses compétences', () => {
  render(<SkillsSection skills={{ Cloud: ['Docker', 'AWS'], Langues: ['Anglais (B2)'] }} />)
  expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
    'Cloud',
    'Langues',
  ])
  const cloud = within(screen.getByRole('list', { name: 'Cloud' })).getAllByRole('listitem')
  expect(cloud.map((item) => item.textContent)).toEqual(['Docker', 'AWS'])
  expect(cloud[0].querySelector('svg')).toBeInTheDocument()
  expect(screen.getByText('Anglais (B2)').querySelector('svg')).not.toBeInTheDocument()
})
