import type { ReactNode } from 'react'
import type { Education, Experience } from '../api/types'
import { formatPeriod } from './dates'
import { Description } from './Description'
import { RevealItem } from './RevealItem'
import { SCHOOL_LOGOS } from './schoolLogos'
import { useWalker } from './useWalker'
import { WalkingGirl } from './WalkingGirl'

/** Distance entre le haut d'une étape et le centre de son point, en pixels. */
const DOT_Y = 36

interface StepProps {
  reached: boolean
  period: string
  title: string
  place: string
  logo?: ReactNode
  children?: ReactNode
}

function Step({ reached, period, title, place, logo, children }: StepProps) {
  return (
    <RevealItem className="relative" data-step={DOT_Y}>
      <span
        aria-hidden="true"
        data-reached={reached}
        style={{ top: DOT_Y }}
        className="absolute -left-5 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-border bg-surface ring-accent-soft transition-colors data-[reached=true]:border-accent data-[reached=true]:bg-accent data-[reached=true]:ring-4 md:-left-8"
      />
      <article className="rounded-2xl border border-border bg-surface p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="font-mono text-sm text-accent">{period}</p>
            <h4 className="mt-1 text-lg font-semibold">{title}</h4>
            <p className="text-muted">{place}</p>
          </div>
          {logo}
        </div>
        {children && <div className="mt-4">{children}</div>}
      </article>
    </RevealItem>
  )
}

function SchoolLogo({ school }: { school: string }) {
  const logo = SCHOOL_LOGOS[school]
  if (!logo) return null
  return (
    <img
      src={logo.src}
      alt={school}
      width={logo.width}
      height={logo.height}
      loading="lazy"
      className="h-16 w-auto rounded-lg bg-logo p-2"
    />
  )
}

interface JourneySectionProps {
  experiences: Experience[]
  education: Education[]
}

/** Parcours : frise des expériences puis des formations, suivie par un personnage qui marche. */
export function JourneySection({ experiences, education }: JourneySectionProps) {
  const { timelineRef, walkerRef, step, walking } = useWalker()

  return (
    <section
      id="parcours"
      aria-labelledby="parcours-titre"
      className="mx-auto max-w-page scroll-mt-16 px-4 py-16"
    >
      <p className="font-mono text-accent">## parcours</p>
      <h2 id="parcours-titre" className="mt-2 text-2xl font-semibold md:text-3xl">
        Parcours
      </h2>
      {/* À gauche : la place du personnage, puis la ligne de la frise. À droite : les étapes. */}
      <div ref={timelineRef} className="relative mt-8 pl-16 md:pl-28">
        <div
          aria-hidden="true"
          className="absolute inset-y-0 left-11 w-0.5 -translate-x-1/2 bg-border md:left-20"
        />
        {/* Bloc de hauteur nulle posé à la hauteur du point : les pieds arrivent juste en dessous. */}
        <div ref={walkerRef} aria-hidden="true" className="absolute top-0 left-0 h-0 md:left-2">
          <div className="absolute bottom-0 left-0 translate-y-3">
            <WalkingGirl walking={walking} />
          </div>
        </div>
        <h3 id="experiences-titre" className="text-xl font-semibold md:text-2xl">
          Expériences
        </h3>
        <ol aria-labelledby="experiences-titre" className="mt-4 space-y-6">
          {experiences.map((experience, index) => (
            <Step
              key={`${experience.company} ${experience.start_date}`}
              reached={index <= step}
              period={formatPeriod(experience.start_date, experience.end_date, 'month')}
              title={experience.role}
              place={experience.company}
            >
              {experience.description && <Description text={experience.description} />}
            </Step>
          ))}
        </ol>
        <h3 id="formations-titre" className="mt-10 text-xl font-semibold md:text-2xl">
          Formations
        </h3>
        <ol aria-labelledby="formations-titre" className="mt-4 space-y-6">
          {education.map(({ school, degree, start_date, end_date }, index) => (
            <Step
              key={degree}
              reached={experiences.length + index <= step}
              period={formatPeriod(start_date, end_date, 'year')}
              title={degree}
              place={school}
              logo={<SchoolLogo school={school} />}
            />
          ))}
        </ol>
      </div>
    </section>
  )
}
