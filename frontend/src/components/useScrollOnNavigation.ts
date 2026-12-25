import { useEffect } from 'react'
import { NavigationType, useLocation, useNavigationType } from 'react-router'

const findSection = (hash: string) => (hash ? document.getElementById(hash.slice(1)) : null)

/** Défilement lié aux adresses : lien direct vers une section, puis changements de page. */
export function useScrollOnNavigation() {
  const { key, hash } = useLocation()
  const navigationType = useNavigationType()

  // Lien direct (« /#competences ») : le navigateur cherche l'ancre avant que React ait affiché
  // la section, donc on y va nous-mêmes au premier affichage.
  useEffect(() => {
    findSection(window.location.hash)?.scrollIntoView({ behavior: 'instant' })
  }, [])

  // Clic sur un lien interne : la section demandée (« /#projets »), sinon le haut de la page.
  // Retour arrière et ancres natives (POP) : le navigateur gère déjà la position.
  useEffect(() => {
    if (navigationType === NavigationType.Pop) return
    const section = findSection(hash)
    if (section) section.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [key, hash, navigationType])
}
