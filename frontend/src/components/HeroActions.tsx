import { ArrowDown, ArrowUpRight, Download } from 'lucide-react'
import type { Profile } from '../api/types'
import { useCv } from '../api/useCv'
import { THIS_SITE } from '../site'

const BUTTON = 'inline-flex items-center gap-2 rounded-full border px-5 py-2.5 font-medium'
const SECONDARY = `${BUTTON} border-border bg-surface transition-colors hover:border-accent hover:text-accent`

/** Boutons de la Présentation : projets, réseaux et CV. */
export function HeroActions({ profile }: { profile: Profile }) {
  // Le PDF est généré par la CI et attaché à chaque release GitHub.
  const repoUrl = useCv().projects.find(({ slug }) => slug === THIS_SITE)?.repo_url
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
      {repoUrl && (
        <a href={`${repoUrl}/releases/latest/download/cv.pdf`} className={SECONDARY}>
          <Download aria-hidden="true" size={18} />
          Télécharger mon CV
        </a>
      )}
    </div>
  )
}
