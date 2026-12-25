import { expect, it } from 'vitest'
import { walkerPosition } from './walkerPosition'

const STEPS = [100, 300, 500]

it('attend devant la première étape, sans l’allumer, avant d’y arriver', () => {
  expect(walkerPosition(0, STEPS)).toEqual({ y: 100, step: -1, paused: true })
})

it('s’arrête autour de chaque étape', () => {
  expect(walkerPosition(100, STEPS)).toEqual({ y: 100, step: 0, paused: true })
  expect(walkerPosition(135, STEPS)).toEqual({ y: 100, step: 0, paused: true })
  expect(walkerPosition(265, STEPS)).toEqual({ y: 300, step: 1, paused: true })
})

it('avance avec le défilement entre deux étapes', () => {
  expect(walkerPosition(200, STEPS)).toEqual({ y: 200, step: 0, paused: false })
})

it('reste à la dernière étape ensuite', () => {
  expect(walkerPosition(9999, STEPS)).toEqual({ y: 500, step: 2, paused: true })
})

it('ne fait jamais de saut', () => {
  const positions = Array.from({ length: 500 }, (_, target) => walkerPosition(target, STEPS).y)
  const jumps = positions.slice(1).map((y, i) => y - positions[i])
  expect(Math.min(...jumps)).toBeGreaterThanOrEqual(0)
  expect(Math.max(...jumps)).toBeLessThan(3)
})
