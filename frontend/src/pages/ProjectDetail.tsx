import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { useCv } from '../api/useCv'
import { Description } from '../components/Description'
import { ArchitectureDiagram } from '../components/diagram/ArchitectureDiagram'
import { DIAGRAMS } from '../components/diagram/diagrams'
import { RepoLink } from '../components/RepoLink'
import { StackPills } from '../components/StackPills'
import { NotFound } from './NotFound'

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-10">
      <h2 className="mb-4 text-xl font-semibold md:text-2xl">{title}</h2>
      {children}
    </section>
  )
}

/** Page d'un projet (/projects/:slug). Les rubriques vides de cv.yaml ne sont pas affichées. */
export function ProjectDetail() {
  const { slug } = useParams()
  const { profile, projects } = useCv()
  const project = projects.find((candidate) => candidate.slug === slug)
  if (!project) return <NotFound />

  const { title, summary, context, role, details, results, learnings, stack, diagram } = project

  return (
    <article className="mx-auto max-w-page px-4 py-12">
      <title>{`${title} | ${profile.full_name}`}</title>
      <meta name="description" content={summary} />
      <Link
        to="/#projets"
        className="inline-flex items-center gap-2 text-muted underline-offset-4 hover:text-accent hover:underline"
      >
        <ArrowLeft aria-hidden="true" size={18} />
        Tous les projets
      </Link>
      <p className="mt-8 font-mono text-accent">~/projets/{project.slug}</p>
      <h1 className="mt-2 text-3xl font-semibold md:text-4xl">{title}</h1>
      <p className="mt-4 text-lg text-muted">{summary}</p>
      <dl className="mt-6 space-y-3">
        {context && (
          <div>
            <dt className="font-medium">Contexte</dt>
            <dd className="text-muted">{context}</dd>
          </div>
        )}
        {role && (
          <div>
            <dt className="font-medium">Rôle</dt>
            <dd className="text-muted">{role}</dd>
          </div>
        )}
      </dl>
      {diagram && DIAGRAMS[diagram] && (
        <Block title="Architecture">
          <ArchitectureDiagram name={diagram} />
        </Block>
      )}
      {details && (
        <Block title="Réalisation">
          <Description text={details} />
        </Block>
      )}
      {results && (
        <section className="mt-10 rounded-2xl bg-accent-soft p-6">
          <h2 className="text-xl font-semibold md:text-2xl">Résultat</h2>
          <p className="mt-3 text-lg">{results}</p>
        </section>
      )}
      {learnings && (
        <Block title="Ce que j’ai appris">
          <p className="text-muted">{learnings}</p>
        </Block>
      )}
      <Block title="Technologies">
        <StackPills stack={stack} max={Infinity} />
      </Block>
      <div className="mt-10 flex flex-wrap gap-6">
        <RepoLink project={project} />
        {project.demo_url && (
          <a
            href={project.demo_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-muted underline-offset-4 hover:text-accent hover:underline"
          >
            <ArrowUpRight aria-hidden="true" size={18} />
            Démo
          </a>
        )}
      </div>
    </article>
  )
}
