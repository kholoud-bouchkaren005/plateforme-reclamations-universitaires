import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { homeFor } from '../auth/ProtectedRoute'

export function Login() {
  const { user, loading, login } = useAuth()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (!loading && user) {
    return <Navigate to={homeFor(user.role)} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const loggedInUser = await login({ email: email.trim(), password })
      navigate(homeFor(loggedInUser.role), { replace: true })
    } catch {
      setError('Adresse e-mail ou mot de passe incorrect')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <h1 className="h4 mb-3">Connexion</h1>
              <p className="text-body-secondary small mb-4">
                Accédez à votre espace de gestion des réclamations universitaires.
              </p>

              {error ? (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              ) : null}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label htmlFor="login-email" className="form-label">
                    Adresse e-mail
                  </label>
                  <input
                    id="login-email"
                    type="email"
                    className="form-control"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="prenom.nom@demo.local"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="login-password" className="form-label">
                    Mot de passe
                  </label>
                  <input
                    id="login-password"
                    type="password"
                    className="form-control"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary w-100" disabled={submitting}>
                  {submitting ? 'Connexion en cours...' : 'Se connecter'}
                </button>
              </form>

              <hr className="my-4" />

              <p className="mb-0 text-center small">
                Pas encore de compte ? <Link to="/inscription">Créer un compte</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
