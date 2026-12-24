import { Award } from 'lucide-react'
import type { Certification } from '../api/types'
import { formatYear } from './dates'
import { RevealItem } from './RevealItem'
import { Section } from './Section'

export function CertificationsSection({ certifications }: { certifications: Certification[] }) {
  if (certifications.length === 0) return null

  return (
    <Section id="certifications" title="Certifications">
      <ul aria-labelledby="certifications-titre" className="mt-8 grid gap-6 md:grid-cols-2">
        {certifications.map(({ name, issuer, obtained_on }, index) => (
          <RevealItem key={`${issuer} ${name}`} order={index % 2}>
            <article className="flex h-full items-start gap-4 rounded-2xl border border-border bg-surface p-6">
              <Award aria-hidden="true" size={24} className="mt-0.5 shrink-0 text-accent" />
              <div>
                <h3 className="text-lg font-semibold">{name}</h3>
                <p className="text-muted">
                  {issuer}
                  {obtained_on && ` · ${formatYear(obtained_on)}`}
                </p>
              </div>
            </article>
          </RevealItem>
        ))}
      </ul>
    </Section>
  )
}
