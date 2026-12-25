import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { beforeEach, expect, it, vi } from 'vitest'
import { App } from '../App'
import cv from '../data/cv.json'

const BASE = {
  ...cv.projects[0],
  slug: 'demo',
  title: 'Projet démo',
  stack: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'],
  results: 'Livré en 7 minutes',
  learnings: 'Toujours tester',
  repo_url: 'https://gitlab.com/awa/demo',
  demo_url: 'https://demo.example.com',
  diagram: 'kubeedge' as string | null,
}

function renderProject(project: typeof BASE | null, path = '/projects/demo') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  if (project) queryClient.setQueryData(['cv'], { ...cv, projects: [project] })
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))
})

it('affiche le projet complet, avec son schéma et toute sa stack', async () => {
  renderProject(BASE)
  expect(await screen.findByRole('heading', { level: 1, name: 'Projet démo' })).toBeVisible()
  expect(screen.getByRole('heading', { name: 'Architecture' })).toBeVisible()
  expect(screen.getAllByRole('img', { name: /capteurs émulés avec Cooja/ })).not.toHaveLength(0)
  expect(document.querySelectorAll('.flow-dot')).not.toHaveLength(0)
  expect(screen.getByText('Livré en 7 minutes')).toBeVisible()
  expect(screen.getByText('Toujours tester')).toBeVisible()
  expect(screen.getByText('h')).toBeVisible() // 8e technologie : pas de « +N » ici
  expect(screen.getByRole('link', { name: 'GitLab Projet démo' })).toBeVisible()
  expect(screen.getByRole('link', { name: 'Démo' })).toHaveAttribute('href', BASE.demo_url)
  expect(screen.getByRole('link', { name: 'Tous les projets' })).toHaveAttribute('href', '/#projets')
})

it('masque les rubriques vides et un schéma inconnu', async () => {
  renderProject({ ...BASE, diagram: 'inconnu', results: '', learnings: '', demo_url: '' })
  expect(await screen.findByRole('heading', { level: 1 })).toBeVisible()
  for (const name of ['Architecture', 'Résultat', 'Ce que j’ai appris']) {
    expect(screen.queryByRole('heading', { name })).not.toBeInTheDocument()
  }
  expect(screen.queryByRole('link', { name: 'Démo' })).not.toBeInTheDocument()
})

it('affiche la page 404 pour un projet inconnu', async () => {
  renderProject(null, '/projects/inexistant')
  expect(await screen.findByRole('heading', { name: 'Page introuvable' })).toBeVisible()
})
