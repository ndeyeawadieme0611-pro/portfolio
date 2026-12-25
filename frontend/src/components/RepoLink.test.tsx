import { render, screen } from '@testing-library/react'
import { expect, it } from 'vitest'
import { RepoLink } from './RepoLink'

it.each([
  ['GitLab', 'https://gitlab.com/awa/projet'],
  ['GitLab', 'https://gitlab.exemple.fr/awa/projet'],
  ['GitHub', 'https://github.com/awa/projet'],
])('affiche un lien %s pour %s', (label, repo_url) => {
  render(<RepoLink project={{ title: 'Mon projet', repo_url }} />)
  expect(screen.getByRole('link', { name: `${label} Mon projet` })).toHaveAttribute('href', repo_url)
})

it('n’affiche aucun lien sans repo_url', () => {
  const { container } = render(<RepoLink project={{ title: 'Mon projet', repo_url: null }} />)
  expect(container).toBeEmptyDOMElement()
})
