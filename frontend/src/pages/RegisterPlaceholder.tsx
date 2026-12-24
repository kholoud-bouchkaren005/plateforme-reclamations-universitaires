import { Link } from 'react-router'

export function RegisterPlaceholder() {
  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <h1 className="h4 mb-3">Inscription étudiant</h1>
              <p className="text-body-secondary">
                Page provisoire : le formulaire d&apos;inscription sera ajouté dans la suite du
                Sprint 1.
              </p>
              <Link to="/connexion" className="btn btn-outline-primary">
                Retour à la connexion
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
