import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { ProfilePhoto } from './ProfilePhoto'

it('affiche les initiales tant que la photo n’existe pas', () => {
  render(<ProfilePhoto name="Ndeye Awa Dieme" src={null} />)
  expect(screen.getByText('NAD')).toBeVisible()
  expect(screen.queryByRole('img')).not.toBeInTheDocument()
})

it('affiche la photo avec un texte alternatif quand elle existe', () => {
  render(<ProfilePhoto name="Ndeye Awa Dieme" src="/photo.webp" />)
  expect(screen.getByRole('img', { name: 'Portrait de Ndeye Awa Dieme' })).toHaveAttribute(
    'src',
    '/photo.webp',
  )
  expect(screen.queryByText('NAD')).not.toBeInTheDocument()
})

it('affiche les initiales si le chargement de la photo échoue', () => {
  render(<ProfilePhoto name="Ndeye Awa Dieme" src="/photo.webp" />)
  fireEvent.error(screen.getByRole('img'))
  expect(screen.getByText('NAD')).toBeVisible()
  expect(screen.queryByRole('img')).not.toBeInTheDocument()
})
