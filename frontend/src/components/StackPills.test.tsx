import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { StackPills } from './StackPills'

const pills = () => screen.getAllByRole('listitem')

it('affiche le nom avec son logo, ou le nom seul si le logo n’existe pas', () => {
  render(<StackPills stack={['Python', 'Cooja']} />)
  const [python, cooja] = pills()
  expect(python).toHaveTextContent('Python')
  expect(python.querySelector('svg')).toBeInTheDocument()
  expect(cooja).toHaveTextContent('Cooja')
  expect(cooja.querySelector('svg')).not.toBeInTheDocument()
})

it('n’affiche pas de « +N » jusqu’à 6 technologies', () => {
  render(<StackPills stack={['a', 'b', 'c', 'd', 'e', 'f']} />)
  expect(pills().map((pill) => pill.textContent)).toEqual(['a', 'b', 'c', 'd', 'e', 'f'])
})

it('regroupe les technologies suivantes dans « +N »', () => {
  render(<StackPills stack={['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']} />)
  expect(pills()).toHaveLength(7)
  expect(screen.getByText('+2')).toBeVisible()
  expect(screen.getByText('et aussi : g, h')).toBeInTheDocument()
})
