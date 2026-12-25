import { Menu, X } from 'lucide-react'
import { useRef, useState, type KeyboardEvent } from 'react'
import { Link, useLocation } from 'react-router'
import { ThemeToggle } from './ThemeToggle'
import { useVisibleSection } from './useVisibleSection'

const LINKS = [
  { id: 'projets', label: 'Projets' },
  { id: 'parcours', label: 'Parcours' },
  { id: 'competences', label: 'Compétences' },
  { id: 'contact', label: 'Contact' },
]
const SECTION_IDS = LINKS.map(({ id }) => id)

/** En-tête fixe : logo, liens vers les sections (menu ☰ sur mobile), bouton de thème. */
export function Header() {
  const { pathname } = useLocation()
  const visibleSection = useVisibleSection(SECTION_IDS, pathname)
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  const close = () => setOpen(false)
  const closeOnEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !open) return
    close()
    menuButton.current?.focus()
  }

  return (
    <header className="sticky top-0 z-10 h-16 border-b border-border bg-bg">
      <div className="mx-auto flex h-full max-w-page items-center gap-3 px-4">
        <Link to="/" onClick={close} className="mr-auto font-mono text-lg">
          ~/awa<span className="sr-only"> (accueil)</span>
        </Link>
        <nav aria-label="Navigation principale" onKeyDown={closeOnEscape}>
          <button
            ref={menuButton}
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(!open)}
            className="block cursor-pointer rounded-full border border-border bg-surface p-2.5 text-muted hover:text-accent md:hidden"
          >
            {open ? <X aria-hidden="true" size={20} /> : <Menu aria-hidden="true" size={20} />}
          </button>
          {/* Mobile : panneau sous l'en-tête. Ordinateur : liens alignés, toujours visibles. */}
          <ul
            id="menu"
            className={`${open ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col border-b border-border bg-bg px-4 py-2 md:static md:mr-3 md:flex md:flex-row md:gap-6 md:border-0 md:p-0`}
          >
            {LINKS.map(({ id, label }) => {
              const props = {
                onClick: close,
                'aria-current': visibleSection === id ? ('location' as const) : undefined,
                className:
                  'block py-3 text-muted hover:text-accent aria-[current]:font-medium aria-[current]:text-accent md:py-1',
              }
              return (
                <li key={id}>
                  {/* Sur l'accueil, une ancre native : le navigateur gère défilement et focus. */}
                  {pathname === '/' ? (
                    <a href={`#${id}`} {...props}>
                      {label}
                    </a>
                  ) : (
                    <Link to={`/#${id}`} {...props}>
                      {label}
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>
        <ThemeToggle />
      </div>
    </header>
  )
}
