import { Outlet } from 'react-router'
import { EnvironmentBadge } from './EnvironmentBadge'
import { Footer } from './Footer'
import { Header } from './Header'
import { useScrollOnNavigation } from './useScrollOnNavigation'

export function Layout() {
  useScrollOnNavigation()

  return (
    <>
      <Header />
      {/* Chaque page gère sa largeur : le fond de la Présentation va d'un bord à l'autre. */}
      <main>
        <Outlet />
      </main>
      <Footer />
      <EnvironmentBadge />
    </>
  )
}
