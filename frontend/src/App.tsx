import { Route, Routes } from 'react-router'
import { useHealth } from './api/useHealth'
import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'

export function App() {
  useHealth() // réveille l'API dès l'arrivée, quelle que soit la page

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
