import { useQuery } from '@tanstack/react-query'
import cvJson from '../data/cv.json'
import { fetchCv } from './client'
import type { Cv } from './types'

// Ce typage vérifie au build que cv.yaml a bien la forme attendue.
const snapshot: Cv = cvJson

/** Contenu du CV : le snapshot tout de suite, puis la réponse de l'API dès qu'elle arrive. */
export function useCv(): Cv {
  const { data } = useQuery({
    queryKey: ['cv'],
    queryFn: ({ signal }) => fetchCv(signal),
    initialData: snapshot,
    initialDataUpdatedAt: 0, // snapshot considéré comme ancien : rafraîchi dès le chargement
    staleTime: 5 * 60 * 1000, // ensuite, pas de nouvel appel pendant 5 minutes
  })
  return data
}
