import type { CSSProperties } from 'react'
import { TECH_LOGOS } from './techLogos'

const MAX_PILLS = 6
const PILL = 'inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-sm'

/** Stack en pastilles « logo + nom » : 6 au maximum, puis « +N ». Sans logo fiable, le nom seul. */
export function StackPills({ stack }: { stack: string[] }) {
  const hidden = stack.slice(MAX_PILLS)

  return (
    <ul aria-label="Technologies" className="flex flex-wrap gap-2">
      {stack.slice(0, MAX_PILLS).map((tech) => {
        const logo = TECH_LOGOS[tech]
        return (
          <li key={tech} className={`group ${PILL}`}>
            {logo && (
              // Décoratif : le nom est écrit à côté. Couleur de la marque au survol de la pastille.
              <logo.Icon
                aria-hidden="true"
                size={16}
                className="shrink-0 text-muted transition-colors group-hover:text-(--brand)"
                style={{ '--brand': logo.color } as CSSProperties}
              />
            )}
            {tech}
          </li>
        )
      })}
      {hidden.length > 0 && (
        <li className={PILL} title={hidden.join(', ')}>
          <span aria-hidden="true">+{hidden.length}</span>
          <span className="sr-only">et aussi : {hidden.join(', ')}</span>
        </li>
      )}
    </ul>
  )
}
