import { Link } from 'react-router'

export function NotFound() {
  return (
    <div className="mx-auto max-w-page px-4 py-16">
      <title>Page introuvable</title>
      <p className="font-mono text-sm text-muted">404</p>
      <h1 className="mt-2 text-4xl font-semibold">Page introuvable</h1>
      <p className="mt-4 text-muted">Cette adresse ne correspond à aucune page du site.</p>
      <Link to="/" className="mt-6 inline-block text-accent underline underline-offset-4">
        Revenir à l’accueil
      </Link>
    </div>
  )
}
