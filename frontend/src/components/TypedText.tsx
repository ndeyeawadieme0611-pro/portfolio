import { useEffect, useState } from 'react'
import { useReducedMotion } from '../theme/useReducedMotion'

const LETTER_MS = 45

/** Texte qui s'écrit lettre par lettre, suivi d'un curseur qui clignote. */
export function TypedText({ text }: { text: string }) {
  const reducedMotion = useReducedMotion()
  const [count, setCount] = useState(0)
  const done = reducedMotion || count >= text.length

  useEffect(() => {
    if (done) return
    const timer = setInterval(() => setCount((current) => current + 1), LETTER_MS)
    return () => clearInterval(timer)
  }, [done])

  const typed = done ? text : text.slice(0, count)

  return (
    <>
      {/* Les lecteurs d'écran reçoivent le texte entier, pas les lettres une à une. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        <span data-testid="typed">{typed}</span>
        {/* Le curseur ne prend pas de place, pour ne pas déplacer le texte. */}
        <span className="relative">
          <span className="absolute bottom-0 left-0.5 h-[1.1em] w-0.5 animate-blink bg-accent" />
        </span>
        {/* La suite, invisible, réserve la place : la page ne bouge pas pendant l'écriture. */}
        <span className="invisible">{text.slice(typed.length)}</span>
      </span>
    </>
  )
}
