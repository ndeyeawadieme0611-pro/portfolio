interface SchoolLogo {
  src: string
  width: number
  height: number
}

const ESP: SchoolLogo = { src: '/logos/esp.webp', width: 84, height: 96 }

/** Noms d'écoles de cv.yaml → logo de public/logos. Une école absente de la table n'a pas de logo. */
export const SCHOOL_LOGOS: Partial<Record<string, SchoolLogo>> = {
  'Sorbonne Université, Paris': { src: '/logos/sorbonne.webp', width: 239, height: 96 },
  'École Supérieure Polytechnique, Dakar': ESP,
}
