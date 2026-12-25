import { SiGithub, SiGitlab } from 'react-icons/si'
import type { Project } from '../api/types'

/** Lien vers le dépôt d'un projet (GitLab ou GitHub selon l'adresse), absent si repo_url est vide. */
export function RepoLink({ project }: { project: Pick<Project, 'title' | 'repo_url'> }) {
  if (!project.repo_url) return null

  const isGitLab = project.repo_url.includes('gitlab')
  const Icon = isGitLab ? SiGitlab : SiGithub

  return (
    <a
      href={project.repo_url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 text-muted underline-offset-4 hover:text-accent hover:underline"
    >
      <Icon aria-hidden="true" size={18} />
      <span>
        {isGitLab ? 'GitLab' : 'GitHub'} <span className="sr-only">{project.title}</span>
      </span>
    </a>
  )
}
