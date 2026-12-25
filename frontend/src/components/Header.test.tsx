import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { expect, it, vi } from 'vitest'
import { Header } from './Header'

const renderHeader = (path = '/') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Header />
      <section id="projets" />
      <section id="parcours" />
    </MemoryRouter>,
  )
const menuButton = () => screen.getByRole('button', { name: 'Menu' })
const links = () => within(screen.getByRole('navigation')).getAllByRole('link')

it('propose un lien vers chaque section', () => {
  renderHeader()
  expect(links().map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
    ['Projets', '#projets'],
    ['Parcours', '#parcours'],
    ['Compétences', '#competences'],
    ['Contact', '#contact'],
  ])
})

it('renvoie vers l’accueil depuis une autre page', () => {
  renderHeader('/projects/cinedb')
  expect(links()[0]).toHaveAttribute('href', '/#projets')
})

it('ouvre le menu au clavier et le ferme après un clic sur un lien', async () => {
  const user = userEvent.setup()
  renderHeader()
  const list = document.getElementById(menuButton().getAttribute('aria-controls')!)
  expect(menuButton()).toHaveAttribute('aria-expanded', 'false')
  expect(list).toHaveClass('hidden')

  await user.tab() // logo
  await user.tab()
  expect(menuButton()).toHaveFocus()
  await user.keyboard('{Enter}')
  expect(menuButton()).toHaveAttribute('aria-expanded', 'true')
  expect(list).not.toHaveClass('hidden')

  await user.click(screen.getByRole('link', { name: 'Parcours' }))
  expect(menuButton()).toHaveAttribute('aria-expanded', 'false')
  expect(list).toHaveClass('hidden')
})

it('ferme le menu avec Échap et rend le focus au bouton', async () => {
  const user = userEvent.setup()
  renderHeader()
  await user.click(menuButton())
  await user.tab()
  expect(links()[0]).toHaveFocus()

  await user.keyboard('{Escape}')
  expect(menuButton()).toHaveAttribute('aria-expanded', 'false')
  expect(menuButton()).toHaveFocus()
})

it('signale la section visible avec aria-current', () => {
  type Entry = { isIntersecting: boolean; target: Element }
  let notify: (entries: Entry[]) => void = () => {}
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: typeof notify) {
        notify = callback
      }
      observe() {}
      disconnect() {}
    },
  )
  renderHeader()
  const entry = (id: string, isIntersecting: boolean) => ({
    isIntersecting,
    target: document.getElementById(id)!,
  })
  const current = () =>
    links()
      .filter((link) => link.hasAttribute('aria-current'))
      .map((link) => link.textContent)

  expect(current()).toEqual([])
  act(() => notify([entry('projets', true)]))
  expect(current()).toEqual(['Projets'])
  act(() => notify([entry('projets', false), entry('parcours', true)]))
  expect(current()).toEqual(['Parcours'])
  act(() => notify([entry('parcours', false)]))
  expect(current()).toEqual([])
})
