import { useCv } from '../api/useCv'
import { useHealth } from '../api/useHealth'
import { THIS_SITE } from '../site'

/** Pied de page : badge CI, version déployée (si l'API répond) et lien vers le code source. */
export function Footer() {
  const repoUrl = useCv().projects.find(({ slug }) => slug === THIS_SITE)?.repo_url
  const health = useHealth()

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-page flex-wrap items-center gap-x-6 gap-y-3 px-4 py-6 text-sm text-muted">
        <p>Ce site est déployé automatiquement</p>
        {repoUrl && (
          <a href={`${repoUrl}/actions/workflows/ci.yml`} target="_blank" rel="noreferrer">
            <img
              src={`${repoUrl}/actions/workflows/ci.yml/badge.svg?branch=main`}
              alt="État de la CI"
              height={20}
              className="h-5"
            />
          </a>
        )}
        {health && (
          <p className="inline-flex items-center gap-2">
            <span aria-hidden="true" className="size-2 rounded-full bg-success" />
            <span>
              Version <span className="font-mono">{health.version}</span>
            </span>
          </p>
        )}
        {repoUrl && (
          <a
            href={repoUrl}
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-4 hover:text-accent"
          >
            Code source
          </a>
        )}
      </div>
    </footer>
  )
}
