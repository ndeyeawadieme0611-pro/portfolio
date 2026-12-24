import { useHealth } from '../api/useHealth'

/** Pastille « API en ligne · version », masquée tant que l'API ne répond pas. */
export function ApiStatus() {
  const health = useHealth()

  return (
    // Hauteur réservée : la page ne bouge pas quand la pastille apparaît.
    <div className="min-h-9">
      {health && (
        <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-sm">
          <span aria-hidden="true" className="size-2 animate-pulse rounded-full bg-success" />
          <span>
            API en ligne · <span className="font-mono">{health.version}</span>
          </span>
        </p>
      )}
    </div>
  )
}
