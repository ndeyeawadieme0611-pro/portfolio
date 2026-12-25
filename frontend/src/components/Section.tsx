import type { ReactNode } from 'react'

interface SectionProps {
  /** Ancre de la section, aussi utilisée pour l'identifiant du titre : `<id>-titre`. */
  id: string
  title: string
  /** Texte après « ## », si l'ancre ne convient pas (accents). */
  label?: string
  children: ReactNode
}

/** Section de la page d'accueil : petit libellé monospace (« ## projets »), titre, contenu. */
export function Section({ id, title, label = id, children }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-titre`}
      className="mx-auto max-w-page scroll-mt-16 px-4 py-16"
    >
      {/* Décoratif : le titre dit la même chose. */}
      <p aria-hidden="true" className="font-mono text-accent">
        ## {label}
      </p>
      <h2 id={`${id}-titre`} className="mt-2 text-2xl font-semibold md:text-3xl">
        {title}
      </h2>
      {children}
    </section>
  )
}
