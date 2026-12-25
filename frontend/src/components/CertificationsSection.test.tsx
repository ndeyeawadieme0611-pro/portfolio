import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { CertificationsSection } from './CertificationsSection'

it('affiche l’organisme, et l’année si elle est connue', () => {
  render(
    <CertificationsSection
      certifications={[
        { name: 'Réseaux', issuer: 'Cisco', obtained_on: '2022-01-01' },
        { name: 'Spectre', issuer: 'UIT', obtained_on: null },
      ]}
    />,
  )
  expect(screen.getByText('Cisco · 2022')).toBeVisible()
  expect(screen.getByText('UIT')).toBeVisible()
})

it('n’affiche pas la section sans certification', () => {
  const { container } = render(<CertificationsSection certifications={[]} />)
  expect(container).toBeEmptyDOMElement()
})
