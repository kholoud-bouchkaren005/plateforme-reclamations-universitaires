import { Link, Route, Routes } from 'react-router'

function HomePage() {
  return (
    <main className="container py-5">
      <h1 className="mb-3">Plateforme de réclamations universitaires</h1>
      <p className="lead text-body-secondary">
        Socle technique initial prêt pour le développement des parcours du projet.
      </p>
    </main>
  )
}

export default function App() {
  return (
    <>
      <nav className="navbar bg-body-tertiary border-bottom">
        <div className="container">
          <Link className="navbar-brand fw-semibold" to="/">
            Réclamations universitaires
          </Link>
        </div>
      </nav>
      <Routes>
        <Route path="/" element={<HomePage />} />
      </Routes>
    </>
  )
}
