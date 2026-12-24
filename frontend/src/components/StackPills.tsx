import { Pill, TechPill } from './Pill'

const MAX_PILLS = 6

/** Stack en pastilles : 6 au maximum, puis « +N ». */
export function StackPills({ stack }: { stack: string[] }) {
  const hidden = stack.slice(MAX_PILLS)

  return (
    <ul aria-label="Technologies" className="flex flex-wrap gap-2">
      {stack.slice(0, MAX_PILLS).map((tech) => (
        <li key={tech}>
          <TechPill name={tech} />
        </li>
      ))}
      {hidden.length > 0 && (
        <li title={hidden.join(', ')}>
          <Pill>
            <span aria-hidden="true">+{hidden.length}</span>
            <span className="sr-only">et aussi : {hidden.join(', ')}</span>
          </Pill>
        </li>
      )}
    </ul>
  )
}
