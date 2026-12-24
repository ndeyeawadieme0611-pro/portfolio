import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router'
import type { Project } from '../api/types'
import { RepoLink } from './RepoLink'
import { RevealItem } from './RevealItem'
import { StackPills } from './StackPills'

const COLUMNS = 2

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-surface p-6 transition hover:border-accent hover:shadow-sm motion-safe:hover:-translate-y-1">
      <h3 className="text-lg font-semibold">{project.title}</h3>
      <p className="text-muted">{project.summary}</p>
      {/* mt-auto : pastilles et liens alignés en bas, même si les résumés n'ont pas la même longueur. */}
      <div className="mt-auto">
        <StackPills stack={project.stack} />
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <Link
          to={`/projects/${project.slug}`}
          className="inline-flex items-center gap-2 font-medium text-accent underline-offset-4 hover:underline"
        >
          <span>
            Voir le projet <span className="sr-only">{project.title}</span>
          </span>
          <ArrowRight aria-hidden="true" size={18} />
        </Link>
        <RepoLink project={project} />
      </div>
    </article>
  )
}

/** Projets phares en cartes, puis les autres projets en liste compacte. */
export function ProjectsSection({ projects }: { projects: Project[] }) {
  const featured = projects.filter((project) => project.featured)
  const others = projects.filter((project) => !project.featured)

  return (
    <section
      id="projets"
      aria-labelledby="projets-titre"
      className="mx-auto max-w-page scroll-mt-16 px-4 py-16"
    >
      <p className="font-mono text-accent">## projets</p>
      <h2 id="projets-titre" className="mt-2 text-2xl font-semibold md:text-3xl">
        Projets phares
      </h2>
      <ul aria-labelledby="projets-titre" className="mt-8 grid gap-6 md:grid-cols-2">
        {featured.map((project, index) => (
          <RevealItem key={project.slug} order={index % COLUMNS}>
            <ProjectCard project={project} />
          </RevealItem>
        ))}
      </ul>
      {others.length > 0 && (
        <>
          <h3 id="autres-projets-titre" className="mt-12 text-xl font-semibold md:text-2xl">
            Autres projets
          </h3>
          <ul
            aria-labelledby="autres-projets-titre"
            className="mt-4 divide-y divide-border border-y border-border"
          >
            {others.map((project) => (
              <RevealItem key={project.slug} className="py-4">
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
                  <Link
                    to={`/projects/${project.slug}`}
                    className="font-medium underline-offset-4 hover:text-accent hover:underline"
                  >
                    {project.title}
                  </Link>
                  <div className="text-sm">
                    <RepoLink project={project} />
                  </div>
                </div>
                <p className="mt-1 text-sm text-muted">{project.summary}</p>
              </RevealItem>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
