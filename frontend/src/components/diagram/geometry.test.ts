import { expect, it } from 'vitest'
import type { Diagram } from './diagrams'
import { edgePaths, layout } from './geometry'

const DIAGRAM: Diagram = {
  description: '',
  nodes: {
    a: { label: 'A', detail: '', step: 0, lane: 0 },
    b: { label: 'B', detail: '', step: 1, lane: 0 },
  },
  groups: { cadre: { title: 'Cadre', nodes: ['b'] } },
  edges: [],
}

it('échange les axes entre ordinateur et mobile', () => {
  expect(layout(DIAGRAM, 'wide').boxes.b).toEqual({ x1: 178, y1: 0, x2: 310, y2: 80 })
  expect(layout(DIAGRAM, 'compact').boxes.b).toEqual({ x1: 0, y1: 124, x2: 132, y2: 204 })
})

it('entoure les blocs d’un cadre et l’inclut dans les dimensions', () => {
  const { boxes, bounds } = layout(DIAGRAM, 'wide')
  expect(boxes.cadre).toEqual({ x1: 162, y1: -30, x2: 326, y2: 96 })
  expect(bounds).toEqual({ x1: 0, y1: -30, x2: 326, y2: 96 })
})

it('dessine une pointe, ou deux pour un échange dans les deux sens', () => {
  const { a, b } = layout(DIAGRAM, 'wide').boxes
  expect(edgePaths(a, b, 'wide').arrows).toEqual(['M178 40L171 35L171 45z'])
  expect(edgePaths(a, b, 'wide', { both: true }).arrows).toHaveLength(2)
})

it('sait dessiner une flèche à contresens', () => {
  const { a, b } = layout(DIAGRAM, 'wide').boxes
  expect(edgePaths(b, a, 'wide').line).toMatch(/^M178 40C.* 139 40$/)
})

it('aligne les cadres : même hauteur sur ordinateur, même largeur sur mobile', () => {
  const zones: Diagram = {
    description: '',
    alignGroups: true,
    nodes: {
      a: { label: 'A', detail: '', step: 0, lane: 0 },
      b: { label: 'B', detail: '', step: 0, lane: 1 },
      c: { label: 'C', detail: '', step: 2, lane: 0, compact: { step: 3, lane: 1 } },
    },
    groups: { un: { title: '', nodes: ['a', 'b'] }, deux: { title: '', nodes: ['c'] } },
    edges: [],
  }
  const wide = layout(zones, 'wide').boxes
  expect([wide.deux.y1, wide.deux.y2]).toEqual([wide.un.y1, wide.un.y2])
  const compact = layout(zones, 'compact').boxes
  expect([compact.deux.x1, compact.deux.x2]).toEqual([compact.un.x1, compact.un.x2])
  expect(compact.c).toEqual({ x1: 148, y1: 372, x2: 280, y2: 452 })
  // A et B sont l'un au-dessus de l'autre : flèche verticale
  expect(edgePaths(wide.a, wide.b, 'wide').line).toMatch(/^M66 80C.* 66 97$/)
})

it('part d’un cadre à la hauteur du bloc visé', () => {
  const frame = { x1: 0, y1: 0, x2: 100, y2: 200 }
  const target = { x1: 200, y1: 20, x2: 300, y2: 60 }
  expect(edgePaths(frame, target, 'wide', { fromGroup: true }).line).toMatch(/^M100 40C.* 193 40$/)
})
