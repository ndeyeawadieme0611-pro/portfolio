import { Pill, TechPill } from './Pill'

/** Stack en pastilles : `max` au maximum, puis « +N ». */
export function StackPills({ stack, max = 6 }: { stack: string[]; max?: number }) {
  const hidden = stack.slice(max)

  return (
    <ul aria-label="Technologies" className="flex flex-wrap gap-2">
      {stack.slice(0, max).map((tech) => (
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
