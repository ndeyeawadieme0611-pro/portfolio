import type { Cv } from '../api/types'
import { TechPill } from './Pill'
import { RevealItem } from './RevealItem'
import { Section } from './Section'

/** Une carte par catégorie, dont les pastilles apparaissent en cascade. */
export function SkillsSection({ skills }: { skills: Cv['skills'] }) {
  return (
    <Section id="competences" title="Compétences" label="compétences">
      <ul aria-labelledby="competences-titre" className="mt-8 grid gap-6 md:grid-cols-2">
        {Object.entries(skills).map(([category, names]) => (
          // Nombre impair de catégories : la dernière carte prend toute la largeur.
          <li
            key={category}
            className="rounded-2xl border border-border bg-surface p-6 md:last:odd:col-span-2"
          >
            <h3 className="text-lg font-semibold">{category}</h3>
            <ul aria-label={category} className="mt-4 flex flex-wrap gap-2">
              {names.map((name, index) => (
                <RevealItem key={name} order={index}>
                  <TechPill name={name} />
                </RevealItem>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </Section>
  )
}
