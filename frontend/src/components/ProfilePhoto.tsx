import { useState } from 'react'

interface ProfilePhotoProps {
  name: string
  /** Adresse de la photo, ou null tant qu'elle n'existe pas : les initiales la remplacent. */
  src: string | null
}

const FRAME = 'size-40 rounded-full border-4 border-bg ring-4 ring-accent md:size-56'

const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((word) => word.charAt(0))
    .join('')
    .toUpperCase()

/** Photo ronde avec anneau violet, remplacée par les initiales si elle manque ou ne charge pas. */
export function ProfilePhoto({ name, src }: ProfilePhotoProps) {
  const [failed, setFailed] = useState(false)

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={`Portrait de ${name}`}
        width={400}
        height={400}
        onError={() => setFailed(true)}
        className={`${FRAME} object-cover`}
      />
    )
  }
  return (
    // Décoratif : le nom complet est déjà écrit dans le titre de la page.
    <div
      aria-hidden="true"
      className={`${FRAME} flex items-center justify-center bg-accent-soft font-heading text-5xl font-semibold text-accent md:text-6xl`}
    >
      {initials(name)}
    </div>
  )
}
