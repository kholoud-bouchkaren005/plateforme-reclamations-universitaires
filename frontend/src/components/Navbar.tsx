import { Link, NavLink, useNavigate } from 'react-router'
import type { UserRole } from '../api/types'
import { useAuth } from '../auth/AuthContext'
import { homeFor } from '../auth/ProtectedRoute'

interface NavItem {
  to: string
  label: string
}

const NAV_LINKS_BY_ROLE: Record<UserRole, readonly NavItem[]> = {
  ETUDIANT: [{ to: '/etudiant/reclamations', label: 'Mes réclamations' }],
  RESPONSABLE: [{ to: '/responsable', label: 'Réclamations du service' }],
  ADMIN: [{ to: '/admin', label: 'Administration' }],
}

const ROLE_LABELS: Record<UserRole, string> = {
  ETUDIANT: 'Étudiant',
  RESPONSABLE: 'Responsable',
  ADMIN: 'Administrateur',
}

export function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/connexion', { replace: true })
  }

  return (
    <nav className="navbar navbar-expand-lg bg-body-tertiary border-bottom">
      <div className="container">
        <Link className="navbar-brand fw-semibold" to={user ? homeFor(user.role) : '/connexion'}>
          Réclamations
        </Link>

        {user ? (
          <div className="d-flex flex-wrap align-items-center justify-content-between flex-grow-1 gap-3 ms-3">
            <ul className="navbar-nav me-auto flex-row gap-3">
              {NAV_LINKS_BY_ROLE[user.role].map((item) => (
                <li key={item.to} className="nav-item">
                  <NavLink
                    to={item.to}
                    className={({ isActive }) => `nav-link${isActive ? ' active fw-semibold' : ''}`}
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="d-flex align-items-center gap-3">
              <span
                className="position-relative d-inline-flex align-items-center text-body-secondary"
                aria-label="Notifications"
                title="Notifications"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                  aria-hidden="true"
                >
                  <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2m.995-14.901a1 1 0 1 0-1.99 0A5 5 0 0 0 3 6c0 1.098-.5 6-2 7h14c-1.5-1-2-5.902-2-7 0-2.42-1.72-4.44-4.005-4.901" />
                </svg>
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill text-bg-primary">
                  0
                </span>
              </span>

              <span className="text-body-secondary small">
                <strong className="text-body">
                  {user.prenom} {user.nom}
                </strong>{' '}
                ({ROLE_LABELS[user.role]})
              </span>

              <button
                type="button"
                className="btn btn-outline-danger btn-sm"
                onClick={handleLogout}
              >
                Déconnexion
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </nav>
  )
}
