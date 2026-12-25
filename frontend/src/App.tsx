import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router'
import { useHealth } from './api/useHealth'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

// Chargée seulement à l'ouverture d'un projet : l'accueil reste léger.
const ProjectDetail = lazy(() =>
  import('./pages/ProjectDetail').then((module) => ({ default: module.ProjectDetail })),
)

export function App() {
  useHealth() // réveille l'API dès l'arrivée, quelle que soit la page

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route
          path="projects/:slug"
          element={
            // Hauteur réservée : le pied de page ne saute pas pendant le chargement.
            <Suspense fallback={<div className="min-h-svh" />}>
              <ProjectDetail />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
