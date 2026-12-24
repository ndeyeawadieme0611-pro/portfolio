const MAX_PAUSE = 40

export interface WalkerPosition {
  /** Hauteur du personnage dans la frise, en pixels. */
  y: number
  /** Index de la dernière étape atteinte, -1 avant la première. */
  step: number
  /** Vrai si le personnage est arrêté devant une étape. */
  paused: boolean
}

/**
 * Place le personnage selon le défilement. `target` est la hauteur visée et `steps` celles des étapes.
 * Autour de chaque étape, une zone de pause l'immobilise ; entre deux zones, il avance
 * proportionnellement au défilement, sans jamais sauter.
 */
export function walkerPosition(target: number, steps: number[]): WalkerPosition {
  const last = steps.length - 1
  if (last < 0) return { y: 0, step: -1, paused: true }
  if (target < steps[0]) return { y: steps[0], step: -1, paused: true }

  for (let i = 0; i < last; i++) {
    const [from, to] = [steps[i], steps[i + 1]]
    const pause = Math.min(MAX_PAUSE, (to - from) / 4)
    if (target <= from + pause) return { y: from, step: i, paused: true }
    if (target < to - pause) {
      const progress = (target - from - pause) / (to - from - 2 * pause)
      return { y: from + progress * (to - from), step: i, paused: false }
    }
  }
  return { y: steps[last], step: last, paused: true }
}
