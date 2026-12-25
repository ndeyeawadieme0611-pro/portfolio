import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'

/** Bouton « retour en haut », affiché quand l'élément `after` est passé au-dessus de l'écran. */
export function BackToTop({ after }: { after: string }) {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const element = document.getElementById(after)
    if (!element) return
    const observer = new IntersectionObserver((entries) => {
      setShown(!entries[entries.length - 1].isIntersecting)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [after])

  if (!shown) return null
  return (
    <button
      type="button"
      aria-label="Retour en haut"
      onClick={() => window.scrollTo({ top: 0 })} // fluide ou non : voir scroll-behavior, index.css
      className="fixed right-4 bottom-4 z-10 animate-line-in cursor-pointer rounded-full border border-border bg-surface p-2.5 text-muted hover:border-accent hover:text-accent"
    >
      <ArrowUp aria-hidden="true" size={20} />
    </button>
  )
}
