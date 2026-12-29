import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { App } from './App'
import cv from './data/cv.json'

function renderApp(path = '/') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return queryClient
}

function expectSnapshotDisplayed() {
  expect(screen.getByRole('heading', { level: 1, name: cv.profile.full_name })).toBeVisible()
  // .sr-only : le texte complet, disponible dès l'arrivée (l'autre s'écrit lettre par lettre)
  expect(screen.getByText(cv.profile.headline, { selector: '.sr-only' })).toBeVisible()
}

const apiDown = () => vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch'))

const HEALTH = { status: 'ok', environment: 'local', version: 'abc1234', db: 'ok' }

/** API simulée en ligne : /health et /api/cv répondent. */
const apiUp = (cvBody: unknown = cv) =>
  vi.fn(async (url: string) => Response.json(url.endsWith('/health') ? HEALTH : cvBody))

describe('affichage et API', () => {
  it('affiche la page sans attendre une API qui ne répond jamais', () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})))
    renderApp()
    expectSnapshotDisplayed()
  })

  it('garde la page affichée quand l’API est injoignable', async () => {
    const fetchMock = apiDown()
    vi.stubGlobal('fetch', fetchMock)
    const queryClient = renderApp()

    await waitFor(() => expect(queryClient.getQueryState(['cv'])?.status).toBe('error'))
    expectSnapshotDisplayed()
    const urls = fetchMock.mock.calls.map(([url]) => url)
    expect(urls).toContain('http://api.test/health')
    expect(urls).toContain('http://api.test/api/cv')
  })

  it('garde la page affichée quand l’API renvoie une erreur 503', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 503 })))
    const queryClient = renderApp()

    await waitFor(() => expect(queryClient.getQueryState(['cv'])?.status).toBe('error'))
    expectSnapshotDisplayed()
  })

  it('remplace le snapshot par la réponse de l’API', async () => {
    const fresh = { ...cv, profile: { ...cv.profile, headline: 'Accroche à jour' } }
    vi.stubGlobal('fetch', apiUp(fresh))
    renderApp()

    expectSnapshotDisplayed()
    expect(await screen.findByText('Accroche à jour', { selector: '.sr-only' })).toBeVisible()
  })
})

describe('Présentation', () => {
  it('liste les projets phares dans la console, sauf le site lui-même', () => {
    vi.stubGlobal('fetch', apiDown())
    renderApp()

    const rows = within(screen.getByRole('table', { name: 'Projets phares' })).getAllByRole('row')
    const names = rows.slice(1).map((row) => within(row).getAllByRole('cell')[0].textContent)
    const featured = cv.projects.filter((p) => p.featured).map((p) => p.slug)
    expect(names).toEqual(featured.filter((slug) => slug !== 'portfolio-devops'))
    expect(names).not.toHaveLength(0)
  })

  it('affiche la bio, les technos principales et les boutons', () => {
    vi.stubGlobal('fetch', apiDown())
    renderApp()

    expect(screen.getByText(cv.profile.bio)).toBeVisible()
    const techs = within(screen.getByRole('list', { name: 'Technologies principales' }))
    expect(techs.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Kubernetes',
      'Docker',
      'AWS',
      'Python',
      'CI/CD',
    ])

    const link = (name: string) => screen.getByRole('link', { name })
    expect(link('LinkedIn')).toHaveAttribute('href', cv.profile.linkedin_url)
    expect(link('GitHub')).toHaveAttribute('href', cv.profile.github_url)
    expect(link('Voir mes projets')).toHaveAttribute('href', '#projets')
    expect(document.getElementById('projets')).toBeInTheDocument()
    expect(link('Télécharger mon CV')).toHaveAttribute(
      'href',
      'https://github.com/ndeyeawadieme0611-pro/portfolio/releases/latest/download/cv.pdf',
    )
  })

  it('affiche la disponibilité renvoyée par l’API', async () => {
    const profile = { ...cv.profile, availability: 'Disponible dès demain' }
    vi.stubGlobal('fetch', apiUp({ ...cv, profile }))
    renderApp()

    expect(await screen.findByText('Disponible dès demain')).toBeVisible()
  })
})

describe('Projets', () => {
  it('affiche une carte par projet phare, avec un lien vers sa page', () => {
    vi.stubGlobal('fetch', apiDown())
    renderApp()

    const list = within(screen.getByRole('list', { name: 'Projets phares' }))
    const featured = cv.projects.filter((p) => p.featured)
    expect(list.getAllByRole('article')).toHaveLength(featured.length)
    for (const { slug, title, summary } of featured) {
      expect(list.getByRole('heading', { name: title })).toBeVisible()
      expect(list.getByText(summary)).toBeVisible()
      const link = list.getByRole('link', { name: `Voir le projet ${title}` })
      expect(link).toHaveAttribute('href', `/projects/${slug}`)
    }
  })

  it('liste les autres projets à part', () => {
    vi.stubGlobal('fetch', apiDown())
    renderApp()

    const list = within(screen.getByRole('list', { name: 'Autres projets' }))
    const others = cv.projects.filter((p) => !p.featured)
    expect(list.getAllByRole('listitem')).toHaveLength(others.length)
    for (const { slug, title } of others) {
      expect(list.getByRole('link', { name: title })).toHaveAttribute('href', `/projects/${slug}`)
    }
  })
})

describe('pied de page', () => {
  const footer = () => within(screen.getByRole('contentinfo'))

  it('affiche la version déployée avec un seul appel à /health', async () => {
    const fetchMock = apiUp()
    vi.stubGlobal('fetch', fetchMock)
    renderApp()

    expect(await footer().findByText('abc1234')).toBeVisible()
    expect(fetchMock.mock.calls.filter(([url]) => url.endsWith('/health'))).toHaveLength(1)
  })

  it('masque la version quand l’API ne répond pas, mais garde le badge CI et le dépôt', async () => {
    vi.stubGlobal('fetch', apiDown())
    const queryClient = renderApp()

    await waitFor(() => expect(queryClient.getQueryState(['health'])?.status).toBe('error'))
    expect(footer().queryByText(/Version/)).not.toBeInTheDocument()
    const repo = cv.projects.find((p) => p.slug === 'portfolio-devops')?.repo_url
    expect(footer().getByRole('img', { name: 'État de la CI' })).toHaveAttribute(
      'src',
      `${repo}/actions/workflows/ci.yml/badge.svg?branch=main`,
    )
    expect(footer().getByRole('link', { name: 'Code source' })).toHaveAttribute('href', repo)
  })
})

it('affiche la page 404 pour une adresse inconnue', () => {
  vi.stubGlobal('fetch', apiDown())
  renderApp('/nimporte-quoi')
  expect(screen.getByRole('heading', { name: 'Page introuvable' })).toBeVisible()
})

describe('bouton de thème', () => {
  it('bascule le thème et mémorise le choix', async () => {
    vi.stubGlobal('fetch', apiDown())
    renderApp()

    await userEvent.click(screen.getByRole('button', { name: 'Passer en thème sombre' }))

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(screen.getByRole('button', { name: 'Passer en thème clair' })).toBeVisible()
  })

  it('fonctionne même si localStorage est indisponible', async () => {
    vi.stubGlobal('fetch', apiDown())
    const blocked = () => {
      throw new DOMException('Accès refusé', 'SecurityError')
    }
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, clear: () => {} })
    renderApp()

    await userEvent.click(screen.getByRole('button', { name: 'Passer en thème sombre' }))
    expect(document.documentElement.dataset.theme).toBe('dark')
  })
})
