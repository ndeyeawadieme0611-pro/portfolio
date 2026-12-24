import { act, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { RevealItem } from './RevealItem'

it('apparaît quand l’élément entre dans l’écran, puis arrête d’observer', () => {
  let notify: (entries: { isIntersecting: boolean }[]) => void = () => {}
  const disconnect = vi.fn()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: typeof notify) {
        notify = callback
      }
      observe() {}
      disconnect = disconnect
    },
  )
  render(<RevealItem order={1}>Carte</RevealItem>)
  const item = screen.getByRole('listitem')

  act(() => notify([{ isIntersecting: false }]))
  expect(item).toHaveAttribute('data-visible', 'false')
  expect(disconnect).not.toHaveBeenCalled()

  act(() => notify([{ isIntersecting: true }]))
  expect(item).toHaveAttribute('data-visible', 'true')
  expect(item).toHaveAttribute('style', 'transition-delay: 100ms;')
  expect(disconnect).toHaveBeenCalled()
})
