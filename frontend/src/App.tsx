import { Link, Route, Routes } from 'react-router'

function HomePage() {
  return <main className="container py-5"><h1>Plateforme de r?clamations universitaires</h1><p>Socle technique initial pr?t pour le d?veloppement des parcours du projet.</p></main>
}

export default function App() {
  return <><nav className="navbar bg-body-tertiary"><div className="container"><Link className="navbar-brand" to="/">R?clamations universitaires</Link></div></nav><Routes><Route path="/" element={<HomePage />} /></Routes></>
}
