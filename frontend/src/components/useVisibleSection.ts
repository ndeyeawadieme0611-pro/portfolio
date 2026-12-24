import { useEffect, useState } from 'react'

/** Bande d'une ligne, à 40 % de la hauteur de l'écran : une seule section peut la couvrir à la fois. */
const LINE = '-40% 0px -60% 0px'

/**
 * Id de la section qui passe sur la ligne de lecture, ou null.
 * `page` relance l'observation quand on change de page, car les sections ne sont plus les mêmes.
 */
export function useVisibleSection(ids: readonly string[], page: string): string | null {
  const [visible, setVisible] = useState<string | null>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (isIntersecting) setVisible(target.id)
          else setVisible((current) => (current === target.id ? null : current))
        }
      },
      { rootMargin: LINE },
    )
    for (const id of ids) {
      const section = document.getElementById(id)
      if (section) observer.observe(section)
    }
    return () => {
      observer.disconnect()
      setVisible(null)
    }
  }, [ids, page])

  return visible
}
