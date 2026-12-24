import type { Project } from '../api/types'

const FIRST_LINE_MS = 500
const LINE_MS = 350

const lineDelay = (line: number) => ({ animationDelay: `${FIRST_LINE_MS + line * LINE_MS}ms` })

/** Console « kubectl get projets » : les projets phares apparaissent ligne par ligne. */
export function ProjectsConsole({ projects }: { projects: Project[] }) {
  return (
    <div className="console rounded-2xl border border-border bg-console p-5 font-mono text-sm text-text">
      <p>
        <span className="text-accent">$</span> kubectl get projets
      </p>
      <table aria-label="Projets phares" className="mt-3 w-full text-left">
        <thead>
          <tr className="animate-line-in text-muted" style={lineDelay(0)}>
            <th scope="col" className="py-1 pr-4 font-normal">
              NAME
            </th>
            <th scope="col" className="py-1 font-normal">
              STATUS
            </th>
          </tr>
        </thead>
        <tbody>
          {projects.map((project, index) => (
            <tr key={project.slug} className="animate-line-in" style={lineDelay(index + 1)}>
              <td className="py-1 pr-4 break-all">{project.slug}</td>
              <td className="py-1 text-success">Running</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
