// Dates de cv.yaml (« AAAA-MM-JJ »). UTC : sinon, le 1er du mois peut reculer d'un jour selon le fuseau.
const MONTH = new Intl.DateTimeFormat('fr-FR', { month: 'short', year: 'numeric', timeZone: 'UTC' })
const YEAR = new Intl.DateTimeFormat('fr-FR', { year: 'numeric', timeZone: 'UTC' })

export const formatYear = (date: string) => YEAR.format(new Date(date))

/** Période lisible, par exemple « oct. 2024 – juil. 2025 » ou « 2025 – aujourd'hui ». */
export function formatPeriod(start: string | null, end: string | null, precision: 'month' | 'year') {
  const { format } = precision === 'month' ? MONTH : YEAR
  const endLabel = end ? format(new Date(end)) : "aujourd'hui"
  return start ? `${format(new Date(start))} – ${endLabel}` : endLabel
}
