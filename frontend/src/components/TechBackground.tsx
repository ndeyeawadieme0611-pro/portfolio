import type { CSSProperties } from 'react'
import { TECH_LOGOS } from './techLogos'

/** Position (en %) et taille (en px) de chaque logo. `wide` : masqué sur mobile, pour rester lisible. */
const LOGOS = [
  { tech: 'Kubernetes', x: 5, y: 10, size: 76 },
  { tech: 'Docker', x: 88, y: 8, size: 84 },
  { tech: 'Python', x: 4, y: 78, size: 68 },
  { tech: 'Linux', x: 90, y: 82, size: 66 },
  { tech: 'GitLab CI', x: 50, y: 5, size: 58 },
  { tech: 'Ansible', x: 40, y: 88, size: 54, wide: true },
  { tech: 'AWS', x: 91, y: 44, size: 80, wide: true },
  { tech: 'OpenTofu', x: 3, y: 44, size: 60, wide: true },
  { tech: 'Prometheus', x: 56, y: 40, size: 54, wide: true },
  { tech: 'Grafana', x: 68, y: 89, size: 56, wide: true },
]

/** Fond de la Présentation : des logos de technologies qui flottent. Décoratif, donc caché aux lecteurs d'écran. */
export function TechBackground() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {LOGOS.map(({ tech, x, y, size, wide }, index) => {
        const logo = TECH_LOGOS[tech]
        if (!logo) return null
        const style = {
          left: `${x}%`,
          top: `${y}%`,
          color: logo.color,
          // Durées et départs différents : les logos ne bougent jamais tous ensemble.
          animationDuration: `${14 + (index % 5) * 3}s`,
          animationDelay: `${index * -4}s`,
          animationDirection: index % 2 ? 'reverse' : 'normal',
        } satisfies CSSProperties
        return (
          <span key={tech} style={style} className={`tech-float ${wide ? 'hidden lg:block' : ''}`}>
            <logo.Icon size={size} />
          </span>
        )
      })}
    </div>
  )
}
