/** Personnage original de la frise, ordinateur portable sous le bras. Décoratif. */
export function WalkingGirl({ walking }: { walking: boolean }) {
  return (
    <svg
      viewBox="0 0 64 100"
      aria-hidden="true"
      data-walking={walking}
      className="walking-girl h-14 w-9 md:h-20 md:w-[51px]"
    >
      <g className="walking-girl-body">
        {/* Jambe et bras arrière */}
        <g className="walking-girl-leg-back">
          <path d="M29 66v24" className="stroke-muted" strokeWidth="6" strokeLinecap="round" />
          <path d="M27 93h9" className="stroke-text" strokeWidth="6" strokeLinecap="round" />
        </g>
        {/* Jambe avant */}
        <g className="walking-girl-leg-front">
          <path d="M35 66v24" className="stroke-muted" strokeWidth="6" strokeLinecap="round" />
          <path d="M33 93h9" className="stroke-text" strokeWidth="6" strokeLinecap="round" />
        </g>
        {/* Couettes, robe */}
        <circle cx="15" cy="17" r="8" className="fill-text" />
        <circle cx="45" cy="9" r="7" className="fill-text" />
        <path d="M26 38h12l10 32q-16 5-32 0z" className="fill-accent" />
        {/* Ordinateur portable, tenu par le bras avant */}
        <rect
          x="25"
          y="50"
          width="27"
          height="17"
          rx="2.5"
          transform="rotate(-8 38 58)"
          className="fill-surface stroke-text"
          strokeWidth="2.5"
        />
        <circle cx="39" cy="58" r="2" className="fill-accent" />
        <path
          d="M30 43q-4 14 4 23h6"
          fill="none"
          className="stroke-muted"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Tête, cheveux, visage */}
        <circle cx="32" cy="24" r="15" className="fill-accent-soft stroke-text" strokeWidth="2" />
        <path d="M17 26a15 15 0 0 1 29-8q-12 3-18-3-2 9-11 11z" className="fill-text" />
        <circle cx="34" cy="26" r="1.8" className="fill-text" />
        <circle cx="42" cy="26" r="1.8" className="fill-text" />
        <path
          d="M35 32q3 3 6 0"
          fill="none"
          className="stroke-text"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </g>
    </svg>
  )
}
