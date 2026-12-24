import { useQuery } from '@tanstack/react-query'
import { fetchHealth } from './client'
import type { Health } from './types'

/**
 * État de l'API, ou null tant qu'elle ne répond pas (erreurs silencieuses).
 * Appelé au montage de l'app, il réveille aussi l'API (offre gratuite Render).
 * Les composants qui l'utilisent partagent la même requête.
 */
export function useHealth(): Health | null {
  const { data, isSuccess } = useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => fetchHealth(signal),
    staleTime: 60 * 1000,
  })
  return isSuccess ? data : null
}
