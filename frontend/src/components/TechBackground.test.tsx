import { render } from '@testing-library/react'
import { expect, test } from 'vitest'
import { TechBackground } from './TechBackground'

test('affiche les 10 logos et les cache aux lecteurs d’écran', () => {
  const { container } = render(<TechBackground />)
  expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
  expect(container.querySelectorAll('svg')).toHaveLength(10)
})
