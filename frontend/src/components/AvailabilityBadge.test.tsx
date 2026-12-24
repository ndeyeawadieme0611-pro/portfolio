import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { AvailabilityBadge } from './AvailabilityBadge'

it('affiche la disponibilité quand elle est renseignée', () => {
  render(<AvailabilityBadge availability="Disponible dès mars 2027" />)
  expect(screen.getByText('Disponible dès mars 2027')).toBeVisible()
})

// Champ absent du snapshot (undefined) ou renvoyé vide par l'API (null)
it.each([undefined, null])('n’affiche rien quand elle vaut %s', (availability) => {
  const { container } = render(<AvailabilityBadge availability={availability} />)
  expect(container).toBeEmptyDOMElement()
})
