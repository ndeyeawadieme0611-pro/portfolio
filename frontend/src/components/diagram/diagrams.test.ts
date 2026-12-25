import { expect, it } from 'vitest'
import cv from '../../data/cv.json'
import { TECH_LOGOS } from '../techLogos'
import { DIAGRAMS } from './diagrams'
import { layout } from './geometry'

it('connaît tous les schémas cités dans cv.yaml', () => {
  const names = cv.projects.flatMap(({ diagram }) => diagram ?? [])
  expect(names).not.toHaveLength(0)
  expect(names.filter((name) => !DIAGRAMS[name])).toEqual([])
})

it.each(Object.entries(DIAGRAMS))('%s : flèches, cadres et logos existent', (_, diagram) => {
  const { nodes, edges, groups = {} } = diagram!
  const ends = edges.flatMap(([from, to]) => [from, to])
  expect(ends.filter((id) => !nodes[id] && !groups[id])).toEqual([])
  const framed = Object.values(groups).flatMap((group) => group.nodes)
  expect(framed.filter((id) => !nodes[id])).toEqual([])
  const logos = [...Object.values(nodes), ...Object.values(groups)].flatMap(
    ({ logo }) => logo ?? [],
  )
  expect(logos.filter((logo) => !TECH_LOGOS[logo])).toEqual([])
})

it.each(['kubeedge', 'cloud-hybride'])('%s : une icône par boîte et par zone', (name) => {
  const { nodes, groups = {} } = DIAGRAMS[name]!
  const items = [...Object.values(nodes), ...Object.values(groups)]
  expect(items.filter(({ logo, icon }) => !logo && !icon)).toEqual([])
})

it('kubeedge : une VM par zone', () => {
  const { groups = {} } = DIAGRAMS.kubeedge!
  expect(Object.values(groups).map(({ tag }) => tag)).toEqual(['VM', 'VM', 'VM'])
})

it.each(['wide', 'compact'] as const)('cloud-hybride (%s) : chaque boîte tient dans sa zone', (view) => {
  const { boxes } = layout(DIAGRAMS['cloud-hybride']!, view)
  for (const [id, group] of Object.entries(DIAGRAMS['cloud-hybride']!.groups!)) {
    for (const node of group.nodes) {
      expect(boxes[node].x1).toBeGreaterThan(boxes[id].x1)
      expect(boxes[node].x2).toBeLessThan(boxes[id].x2)
      expect(boxes[node].y1).toBeGreaterThan(boxes[id].y1)
      expect(boxes[node].y2).toBeLessThan(boxes[id].y2)
    }
  }
})

it('kubeedge : IoT, edge puis cloud, de gauche à droite et de haut en bas sur mobile', () => {
  const wide = layout(DIAGRAMS.kubeedge!, 'wide').boxes
  expect(wide.iot.x2).toBeLessThan(wide.edge.x1)
  expect(wide.edge.x2).toBeLessThan(wide.cloud.x1)
  const compact = layout(DIAGRAMS.kubeedge!, 'compact').boxes
  expect(compact.iot.y2).toBeLessThan(compact.edge.y1)
  expect(compact.edge.y2).toBeLessThan(compact.cloud.y1)
})
