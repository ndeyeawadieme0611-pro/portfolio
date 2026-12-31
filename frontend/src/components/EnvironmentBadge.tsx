import { useHealth } from '../api/useHealth'

/** Étiquette « preprod », « recette » ou « local ». Rien en production, ni tant que l'API n'a pas répondu. */
export function EnvironmentBadge() {
  const environment = useHealth()?.environment
  if (!environment || environment === 'production') return null

  return (
    <p className="pointer-events-none fixed bottom-4 left-4 z-50 rounded-full border border-accent bg-accent-soft px-3 py-1 font-mono text-sm">
      env: {environment}
    </p>
  )
}
