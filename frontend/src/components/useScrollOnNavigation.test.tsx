import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { useScrollOnNavigation } from './useScrollOnNavigation'

const scrollIntoView = vi.fn()
const scrollTo = vi.fn()

function Page() {
  useScrollOnNavigation()
  return (
    <>
      <Link to="/#projets">Section</Link>
      <Link to="/autre">Page</Link>
      <section id="projets" />
    </>
  )
}
const renderPage = () =>
  render(
    <MemoryRouter>
      <Page />
    </MemoryRouter>,
  )

beforeEach(() => {
  scrollIntoView.mockClear()
  scrollTo.mockClear()
  Element.prototype.scrollIntoView = scrollIntoView // absent de jsdom
  vi.stubGlobal('scrollTo', scrollTo)
})

afterEach(() => window.history.replaceState(null, '', '/'))

it('va à la section d’un lien direct', () => {
  window.history.replaceState(null, '', '/#projets')
  renderPage()
  expect(scrollIntoView).toHaveBeenCalledOnce()
})

it('va à la section demandée, ou en haut d’une nouvelle page', async () => {
  renderPage()
  expect(scrollIntoView).not.toHaveBeenCalled()

  await userEvent.click(screen.getByRole('link', { name: 'Section' }))
  expect(scrollIntoView).toHaveBeenCalledOnce()
  expect(scrollTo).not.toHaveBeenCalled()

  await userEvent.click(screen.getByRole('link', { name: 'Page' }))
  expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'instant' })
})
