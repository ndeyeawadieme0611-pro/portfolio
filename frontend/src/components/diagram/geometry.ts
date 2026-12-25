import type { Diagram, DiagramNode, Place } from './diagrams'

type Direction = 'horizontal' | 'vertical'
/** Ordinateur ou petit écran. */
export type View = 'wide' | 'compact'
const FLOW: Record<View, Direction> = { wide: 'horizontal', compact: 'vertical' }
export interface Box {
  x1: number
  y1: number
  x2: number
  y2: number
}

const NODE = { width: 132, height: 80 }
const ARROW = 7
/** Marge d'un cadre autour de ses blocs, et place du titre en haut. */
const GROUP = { padding: 16, title: 30 }

/** Distance entre les centres de deux blocs voisins, dans le sens du flux puis en travers. */
const SPACING = {
  horizontal: { step: 178, lane: 104 },
  vertical: { step: 124, lane: 148 },
}

/** Passe de (sens du flux, travers) à (x, y). À la verticale, on échange simplement les deux axes. */
const toXY = (along: number, across: number, direction: Direction) =>
  direction === 'horizontal' ? { x: along, y: across } : { x: across, y: along }

export const placeBox = ([x, y, width, height]: Place): Box => ({
  x1: x,
  y1: y,
  x2: x + width,
  y2: y + height,
})

function nodeBox(node: DiagramNode, view: View): Box {
  if ('place' in node) return placeBox(node.place[view])
  const direction = FLOW[view]
  const spacing = SPACING[direction]
  const { step, lane } = (view === 'compact' && node.compact) || node
  const { x, y } = toXY(step * spacing.step, lane * spacing.lane, direction)
  return { x1: x, y1: y, x2: x + NODE.width, y2: y + NODE.height }
}

const around = (boxes: Box[]): Box => ({
  x1: Math.min(...boxes.map((box) => box.x1)),
  y1: Math.min(...boxes.map((box) => box.y1)),
  x2: Math.max(...boxes.map((box) => box.x2)),
  y2: Math.max(...boxes.map((box) => box.y2)),
})

/** Rectangles de tous les blocs et cadres, et dimensions du dessin. */
export function layout(diagram: Diagram, view: View) {
  const boxes: Record<string, Box> = {}
  for (const [id, node] of Object.entries(diagram.nodes)) boxes[id] = nodeBox(node, view)
  for (const [id, group] of Object.entries(diagram.groups ?? {})) {
    if (group.place) {
      boxes[id] = placeBox(group.place[view])
      continue
    }
    const { x1, y1, x2, y2 } = around(group.nodes.map((node) => boxes[node]))
    boxes[id] = {
      x1: x1 - GROUP.padding,
      y1: y1 - GROUP.title,
      x2: x2 + GROUP.padding,
      y2: y2 + GROUP.padding,
    }
  }
  const bounds = around(Object.values(boxes))
  if (diagram.alignGroups) {
    const { x1, y1, x2, y2 } = bounds
    const size = view === 'wide' ? { y1, y2 } : { x1, x2 }
    for (const id of Object.keys(diagram.groups ?? {})) boxes[id] = { ...boxes[id], ...size }
  }
  return { boxes, bounds }
}

/**
 * Courbe entre deux rectangles, avec une pointe à l'arrivée (et au départ si `both`).
 * Vers un cadre (`toGroup`) ou depuis un cadre (`fromGroup`), la flèche va tout droit, à la hauteur
 * de l'autre extrémité.
 */
export function edgePaths(
  from: Box,
  to: Box,
  view: View,
  {
    both = false,
    fromGroup = false,
    toGroup = false,
    vertical = false,
  }: {
    both?: boolean
    fromGroup?: boolean
    toGroup?: boolean
    vertical?: boolean
  } = {},
) {
  // Deux blocs exactement alignés sont reliés tout droit, quel que soit le sens général du flux.
  const aligned = from.y1 === to.y1 ? 'horizontal' : from.x1 === to.x1 ? 'vertical' : FLOW[view]
  const direction = vertical ? 'vertical' : aligned
  const along = (box: Box) => (direction === 'horizontal' ? [box.x1, box.x2] : [box.y1, box.y2])
  const middleAcross = (box: Box) =>
    direction === 'horizontal' ? (box.y1 + box.y2) / 2 : (box.x1 + box.x2) / 2
  const point = (a: number, c: number) => {
    const { x, y } = toXY(a, c, direction)
    return `${x} ${y}`
  }

  const sign = along(to)[0] >= along(from)[0] ? 1 : -1 // -1 : flèche à contresens
  const start = sign === 1 ? along(from)[1] : along(from)[0]
  const end = sign === 1 ? along(to)[0] : along(to)[1]
  const startAcross = middleAcross(fromGroup ? to : from)
  const endAcross = toGroup ? startAcross : middleAcross(to)
  const middle = (start + end) / 2

  const head = (tip: number, across: number, towards: number) => {
    const base = tip - towards * ARROW
    return `M${point(tip, across)}L${point(base, across - 5)}L${point(base, across + 5)}z`
  }
  const lineStart = both ? start + sign * ARROW : start
  return {
    line: `M${point(lineStart, startAcross)}C${point(middle, startAcross)} ${point(middle, endAcross)} ${point(end - sign * ARROW, endAcross)}`,
    arrows: [head(end, endAcross, sign), ...(both ? [head(start, startAcross, -sign)] : [])],
    label: toXY(middle, (startAcross + endAcross) / 2, direction),
  }
}
