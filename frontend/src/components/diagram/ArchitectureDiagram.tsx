import { Box as BoxIcon, Package } from 'lucide-react'
import type { CSSProperties } from 'react'
import { TECH_LOGOS } from '../techLogos'
import { DIAGRAMS, type Diagram, type DiagramGroup, type DiagramNode } from './diagrams'
import { edgePaths, layout, placeBox, type Box, type View } from './geometry'

const LOGO = 20
/** Contour couleur du fond : le texte reste lisible par-dessus une flèche. */
const HALO = { strokeWidth: 12, strokeLinejoin: 'round', paintOrder: 'stroke' } as const

const rect = ({ x1, y1, x2, y2 }: Box) => ({ x: x1, y: y1, width: x2 - x1, height: y2 - y1 })

/** Un pod permanent et deux pods ajoutés par le HPA pendant le pic (.extra-pod, index.css). */
function Pods({ x, y }: { x: number; y: number }) {
  return [-26, 0, 26].map((offset, index) => (
    <BoxIcon
      key={offset}
      x={x + offset - LOGO / 2}
      y={y}
      size={LOGO}
      className={`text-accent ${index > 0 ? 'extra-pod' : ''}`}
    />
  ))
}

function NodeBox({ node, box }: { node: DiagramNode; box: Box }) {
  const { footer, small, lightDelay } = node
  const x = (box.x1 + box.x2) / 2
  const y = (box.y1 + box.y2) / 2 - (footer ? 11 : 0)
  const Icon = node.logo ? TECH_LOGOS[node.logo]?.Icon : node.icon
  const FooterIcon = footer && TECH_LOGOS[footer.logo]?.Icon
  const textY = Icon ? y + 12 : y - 2
  const detail = { x, y: textY + 17, textAnchor: 'middle' as const }
  const detailSize = small ? 'text-[11px]' : 'text-[12px]'

  return (
    <g className={node.appears ? 'factory-output' : undefined}>
      <rect {...rect(box)} rx="14" className="fill-surface-2 stroke-border" />
      {lightDelay !== undefined && (
        <rect
          {...rect(box)}
          rx="14"
          strokeWidth="2"
          className="factory-light fill-accent-soft stroke-accent"
          style={{ animationDelay: `${lightDelay}ms` }}
        />
      )}
      {node.pods ? (
        <Pods x={x} y={y - 30} />
      ) : (
        Icon && <Icon x={x - LOGO / 2} y={y - 30} size={LOGO} className="text-accent" />
      )}
      <text
        x={x}
        y={textY}
        textAnchor="middle"
        className={`fill-text font-medium ${small ? 'text-[12px]' : 'text-[14px]'}`}
      >
        {node.label}
      </text>
      <text {...detail} className={`fill-muted ${detailSize} ${node.peakDetail ? 'off-peak' : ''}`}>
        {node.detail}
      </text>
      {node.peakDetail && (
        <text {...detail} className={`on-peak fill-text font-medium ${detailSize}`}>
          {node.peakDetail}
        </text>
      )}
      {footer && (
        <>
          {FooterIcon && <FooterIcon x={x - 34} y={textY + 26} size={16} className="text-accent" />}
          <text x={x - 12} y={textY + 38} className="fill-text text-[12px]">
            {footer.text}
          </text>
        </>
      )}
    </g>
  )
}

const MARGIN = 10
const TAG_HEIGHT = 18

const FRAMES = {
  default: { className: 'stroke-accent', strokeWidth: 1.5 },
  secondary: { className: 'stroke-muted', strokeWidth: 1.5, strokeDasharray: '4 4' },
  neutral: { className: 'stroke-border', strokeWidth: 1.5 },
  highlight: { className: 'stroke-accent', strokeWidth: 3 },
}

function GroupFrame({ group, box }: { group: DiagramGroup; box: Box }) {
  return <rect {...rect(box)} rx="18" fill="none" {...FRAMES[group.variant ?? 'default']} />
}

/** Titre et étiquette d'un cadre, dessinés par-dessus les flèches qui le traversent. */
function GroupTitle({ group, box }: { group: DiagramGroup; box: Box }) {
  const { tag, title } = group
  const Icon = group.logo ? TECH_LOGOS[group.logo]?.Icon : group.icon
  const y = box.y1 + 16 // milieu de la ligne du titre
  const tagWidth = tag ? tag.length * 6.5 + 19 : 0
  const tagX = box.x2 - 14 - tagWidth

  return (
    <g>
      {Icon && <Icon x={box.x1 + 12} y={y - 7} size={14} className="text-accent" />}
      <text
        x={box.x1 + (Icon ? 31 : 16)}
        y={y}
        dominantBaseline="central"
        {...HALO}
        className="fill-muted stroke-surface text-[12px] font-medium"
      >
        {title}
      </text>
      {tag && (
        <>
          <rect
            x={tagX}
            y={box.y1 - TAG_HEIGHT / 2}
            width={tagWidth}
            height={TAG_HEIGHT}
            rx="9"
            strokeWidth="1.5"
            className="fill-accent-soft stroke-accent"
          />
          <text
            x={tagX + tagWidth / 2}
            y={box.y1}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-text text-[11px] font-medium"
          >
            {tag}
          </text>
        </>
      )}
    </g>
  )
}

/** Tapis roulant sous les postes : le colis avance d'un écart (--pitch) à la fois. */
function Belt({ frame, stations }: { frame: Box; stations: Box[] }) {
  const [first, second] = stations
  const y = first.y2 + 48
  const x = (first.x1 + first.x2) / 2

  return (
    <g>
      <rect
        x={frame.x1 + 8}
        y={y - 5}
        width={frame.x2 - frame.x1 - 16}
        height="10"
        rx="5"
        className="fill-surface-2 stroke-border"
      />
      <path
        d={`M${frame.x1 + 14} ${y}H${frame.x2 - 14}`}
        strokeWidth="3"
        className="flow-line stroke-accent"
      />
      <g className="parcel" style={{ '--pitch': `${second.x1 - first.x1}px` } as CSSProperties}>
        <Package x={x - 13} y={y - 32} size={26} className="fill-accent-soft text-accent" />
      </g>
    </g>
  )
}

function Badge({ lines, box }: { lines: string[]; box: Box }) {
  const x = (box.x1 + box.x2) / 2
  const y = (box.y1 + box.y2) / 2
  return (
    <g>
      <rect {...rect(box)} rx="14" className="fill-accent" />
      {lines.map((line, index) => (
        <text
          key={line}
          x={x}
          y={y + (index - (lines.length - 1) / 2) * 16}
          textAnchor="middle"
          dominantBaseline="central"
          className={`fill-surface ${index === 0 ? 'text-[13px] font-semibold' : 'text-[11px]'}`}
        >
          {line}
        </text>
      ))}
    </g>
  )
}

interface FlowProps {
  diagram: Diagram
  view: View
  className: string
}

function Flow({ diagram, view, className }: FlowProps) {
  const { boxes, bounds } = layout(diagram, view)
  const groups = diagram.groups ?? {}
  // Marge : la bordure des blocs du bord et les étiquettes posées sur les cadres ne sont pas coupées.
  const width = bounds.x2 - bounds.x1 + 2 * MARGIN
  const height = bounds.y2 - bounds.y1 + 2 * MARGIN

  return (
    <svg
      viewBox={`${bounds.x1 - MARGIN} ${bounds.y1 - MARGIN} ${width} ${height}`}
      role="img"
      aria-label={diagram.description}
      style={{ maxWidth: width }}
      className={`mx-auto w-full ${className}`}
    >
      {Object.entries(groups).map(([id, group]) => (
        <GroupFrame key={id} group={group} box={boxes[id]} />
      ))}
      {diagram.edges.map(([from, to, { feedback, label, ...options } = {}]) => {
        const paths = edgePaths(boxes[from], boxes[to], view, {
          ...options,
          fromGroup: from in groups,
          toGroup: to in groups,
        })
        const offsetPath = `path("${paths.line}")`
        return (
          <g key={`${from}-${to}`}>
            <path
              d={paths.line}
              fill="none"
              strokeWidth="2"
              className={`flow-line stroke-accent ${options.both ? 'flow-both' : ''} ${feedback ? 'flow-feedback' : ''}`}
            />
            {paths.arrows.map((arrow) => (
              <path key={arrow} d={arrow} className="fill-accent" />
            ))}
            {/* Point qui suit la flèche (.flow-dot, index.css), caché avec « mouvement réduit ». */}
            <circle r="4" className="flow-dot fill-accent" style={{ offsetPath }} />
            {options.both && (
              <circle r="4" className="flow-dot flow-back fill-accent" style={{ offsetPath }} />
            )}
            {label && (
              <text
                {...paths.label}
                textAnchor="middle"
                dominantBaseline="central"
                {...HALO}
                className="fill-text stroke-surface text-[12px]"
              >
                {label}
              </text>
            )}
          </g>
        )
      })}
      {Object.entries(groups).map(([id, group]) => (
        <GroupTitle key={id} group={group} box={boxes[id]} />
      ))}
      {Object.entries(diagram.nodes).map(([id, node]) => (
        <NodeBox key={id} node={node} box={boxes[id]} />
      ))}
      {Object.entries(groups).map(
        ([id, group]) =>
          group.belt && (
            <Belt key={id} frame={boxes[id]} stations={group.nodes.map((node) => boxes[node])} />
          ),
      )}
      {diagram.badges?.map(({ lines, place }) => (
        <Badge key={lines[0]} lines={lines} box={placeBox(place[view])} />
      ))}
    </svg>
  )
}

/** Schéma d'architecture animé : horizontal sur ordinateur, vertical sur petit écran. */
export function ArchitectureDiagram({ name }: { name: string }) {
  const diagram = DIAGRAMS[name]
  if (!diagram) return null

  return (
    <div className="rounded-2xl border border-border bg-surface p-4 md:p-6">
      <Flow diagram={diagram} view="wide" className="hidden lg:block" />
      <Flow diagram={diagram} view="compact" className="lg:hidden" />
    </div>
  )
}
