import { ArrowDown, ArrowUpRight, Download } from 'lucide-react'
import type { Profile } from '../api/types'

const BUTTON = 'inline-flex items-center gap-2 rounded-full border px-5 py-2.5 font-medium'
const SECONDARY = `${BUTTON} border-border bg-surface transition-colors hover:border-accent hover:text-accent`

/** Boutons de la Présentation : projets, réseaux et CV. */
export function HeroActions({ profile }: { profile: Profile }) {
  const links = [
    { label: 'LinkedIn', url: profile.linkedin_url },
    { label: 'GitHub', url: profile.github_url },
  ]

  return (
    <div className="flex flex-wrap gap-3">
      <a
        href="#projets"
        className={`${BUTTON} border-accent bg-accent text-surface transition-opacity hover:opacity-90`}
      >
        Voir mes projets
        <ArrowDown aria-hidden="true" size={18} />
      </a>
      {links.map(
        ({ label, url }) =>
          url && (
            <a key={label} href={url} target="_blank" rel="noreferrer" className={SECONDARY}>
              {label}
              <ArrowUpRight aria-hidden="true" size={18} />
            </a>
          ),
      )}
      {/* Activé en phase 5b, quand cv.pdf sera attaché aux releases GitHub. */}
      <button
        type="button"
        disabled
        title="Bientôt disponible"
        className={`${BUTTON} cursor-not-allowed border-dashed border-border bg-surface-2 text-muted`}
      >
        <Download aria-hidden="true" size={18} />
        Télécharger mon CV
      </button>
    </div>
  )
}
