import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { EnvironmentBadge } from './EnvironmentBadge'

function renderBadge(environment: string) {
  const health = { status: 'ok', environment, version: 'abc1234', db: 'ok' }
  vi.stubGlobal('fetch', vi.fn(async () => Response.json(health)))
  const queryClient = new QueryClient()
  render(
    <QueryClientProvider client={queryClient}>
      <EnvironmentBadge />
    </QueryClientProvider>,
  )
  return queryClient
}

it('affiche le nom de l’environnement en préprod', async () => {
  renderBadge('preprod')
  expect(await screen.findByText('env: preprod')).toBeVisible()
})

it('n’affiche rien en production', async () => {
  const queryClient = renderBadge('production')
  await waitFor(() => expect(queryClient.getQueryState(['health'])?.status).toBe('success'))
  expect(screen.queryByText(/env:/)).not.toBeInTheDocument()
})
