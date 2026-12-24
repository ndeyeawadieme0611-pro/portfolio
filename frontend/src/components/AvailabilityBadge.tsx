/** Pastille verte de disponibilité, absente si le champ n'est pas renseigné dans cv.yaml. */
export function AvailabilityBadge({ availability }: { availability?: string | null }) {
  if (!availability) return null

  return (
    // rounded-2xl : arrondi complet sur une ligne, coins propres si le texte passe à deux lignes.
    <p className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-success bg-surface px-3 py-1 text-sm font-medium text-success">
      <span aria-hidden="true" className="size-2 shrink-0 animate-pulse rounded-full bg-success" />
      <span>{availability}</span>
    </p>
  )
}
