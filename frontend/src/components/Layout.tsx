import { Link, Outlet } from 'react-router'
import { Footer } from './Footer'
import { ThemeToggle } from './ThemeToggle'

export function Layout() {
  return (
    <>
      <header className="sticky top-0 z-10 h-16 border-b border-border bg-bg">
        <div className="mx-auto flex h-full max-w-page items-center justify-between px-4">
          <Link to="/" className="font-mono text-lg">
            ~/awa<span className="sr-only"> (accueil)</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>
      {/* Chaque page gère sa largeur : le fond de la Présentation va d'un bord à l'autre. */}
      <main>
        <Outlet />
      </main>
      <Footer />
    </>
  )
}
