import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { TypedText } from './TypedText'

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.useRealTimers()
})

it('écrit le texte lettre par lettre jusqu’au bout', () => {
  render(<TypedText text="DevOps" />)
  expect(screen.getByTestId('typed')).toHaveTextContent('')

  act(() => vi.advanceTimersByTime(3 * 45))
  expect(screen.getByTestId('typed').textContent).toBe('Dev')

  act(() => vi.advanceTimersByTime(1000))
  expect(screen.getByTestId('typed').textContent).toBe('DevOps')
  expect(vi.getTimerCount()).toBe(0)
})

it('affiche le texte entier tout de suite si l’appareil demande moins d’animations', () => {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === '(prefers-reduced-motion: reduce)',
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
  render(<TypedText text="DevOps" />)
  expect(screen.getByTestId('typed').textContent).toBe('DevOps')
})
