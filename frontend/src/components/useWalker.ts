import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../theme/useReducedMotion'
import { walkerPosition } from './walkerPosition'

/** Ligne de l'écran que suit le personnage, en part de la hauteur (0 = haut, 1 = bas). */
const VIEWPORT_LINE = 0.72
/** Sans défilement pendant ce délai, le personnage s'arrête de marcher. */
const IDLE_MS = 150

/**
 * Fait avancer le personnage le long de la frise au rythme du défilement.
 * Les étapes sont les éléments [data-step] ; leur valeur est la hauteur de leur point, en pixels.
 */
export function useWalker() {
  const timelineRef = useRef<HTMLDivElement>(null)
  const walkerRef = useRef<HTMLDivElement>(null)
  const reducedMotion = useReducedMotion()
  const [step, setStep] = useState(-1)
  const [walking, setWalking] = useState(false)

  useEffect(() => {
    const timeline = timelineRef.current
    const walker = walkerRef.current
    if (!timeline || !walker) return

    let frame = 0
    let idleTimer: ReturnType<typeof setTimeout> | undefined
    let previousY: number | null = null

    const update = () => {
      frame = 0
      // offsetTop ignore l'animation d'apparition des étapes : la mesure est stable.
      const steps = [...timeline.querySelectorAll<HTMLElement>('[data-step]')].map(
        (element) => element.offsetTop + Number(element.dataset.step),
      )
      const target = reducedMotion
        ? Infinity // immobile à la dernière étape
        : window.innerHeight * VIEWPORT_LINE - timeline.getBoundingClientRect().top
      const position = walkerPosition(target, steps)

      // Style modifié directement : pas de nouveau rendu React à chaque image.
      walker.style.transform = `translateY(${position.y}px)`
      setStep(position.step)

      const moved = previousY !== null && previousY !== position.y
      previousY = position.y
      clearTimeout(idleTimer)
      setWalking(moved && !position.paused)
      idleTimer = setTimeout(() => setWalking(false), IDLE_MS)
    }
    // Au plus une mesure par image affichée, même si le navigateur envoie plus d'événements.
    const schedule = () => {
      frame ||= requestAnimationFrame(update)
    }

    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(timeline)
    if (!reducedMotion) window.addEventListener('scroll', schedule, { passive: true })
    schedule()

    return () => {
      resizeObserver.disconnect()
      window.removeEventListener('scroll', schedule)
      cancelAnimationFrame(frame)
      clearTimeout(idleTimer)
    }
  }, [reducedMotion])

  return { timelineRef, walkerRef, step, walking: walking && !reducedMotion }
}
