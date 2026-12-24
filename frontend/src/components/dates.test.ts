import { expect, it } from 'vitest'
import { formatPeriod } from './dates'

it('affiche les mois ou seulement les années', () => {
  expect(formatPeriod('2024-10-01', '2025-07-31', 'month')).toBe('oct. 2024 – juil. 2025')
  expect(formatPeriod('2022-09-01', '2025-07-31', 'year')).toBe('2022 – 2025')
})

it('gère une période en cours et un début inconnu', () => {
  expect(formatPeriod('2025-09-01', null, 'year')).toBe("2025 – aujourd'hui")
  expect(formatPeriod(null, '2025-07-31', 'year')).toBe('2025')
})
