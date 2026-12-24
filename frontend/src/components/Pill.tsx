import type { CSSProperties, ReactNode } from 'react'
import { TECH_LOGOS } from './techLogos'

export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="group flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-sm">
      {children}
    </span>
  )
}

/** Pastille « logo + nom ». Sans logo fiable dans la table, le nom seul. */
export function TechPill({ name }: { name: string }) {
  const logo = TECH_LOGOS[name]
  return (
    <Pill>
      {logo && (
        // Décoratif : le nom est écrit à côté. Couleur de la marque au survol de la pastille.
        <logo.Icon
          aria-hidden="true"
          size={16}
          className="shrink-0 text-muted transition-colors group-hover:text-(--brand)"
          style={{ '--brand': logo.color } as CSSProperties}
        />
      )}
      {name}
    </Pill>
  )
}
