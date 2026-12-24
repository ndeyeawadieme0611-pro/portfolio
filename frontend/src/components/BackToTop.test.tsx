import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { BackToTop } from './BackToTop'

it('apparaît après la Présentation et remonte en haut de la page', async () => {
  let notify: (entries: { isIntersecting: boolean }[]) => void = () => {}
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
  const scrollTo = vi.fn()
  vi.stubGlobal('scrollTo', scrollTo)
  render(
    <>
      <section id="presentation" />
      <BackToTop after="presentation" />
    </>,
  )

  act(() => notify([{ isIntersecting: true }]))
  expect(screen.queryByRole('button')).not.toBeInTheDocument()

  act(() => notify([{ isIntersecting: false }]))
  await userEvent.click(screen.getByRole('button', { name: 'Retour en haut' }))
  expect(scrollTo).toHaveBeenCalledWith({ top: 0 })
})
