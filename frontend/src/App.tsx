import { Navigate, Route, Routes } from 'react-router'
import { useAuth } from './auth/AuthContext'
import { ProtectedRoute, homeFor } from './auth/ProtectedRoute'
import { Navbar } from './components/Navbar'
import { AdminHomePlaceholder } from './pages/AdminHomePlaceholder'
import { Login } from './pages/Login'
import { RegisterPlaceholder } from './pages/RegisterPlaceholder'
import { ResponsibleHomePlaceholder } from './pages/ResponsibleHomePlaceholder'
import { StudentHomePlaceholder } from './pages/StudentHomePlaceholder'

function RootRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <main className="container py-5 text-center" role="status">
        <div className="spinner-border text-primary me-2" aria-hidden="true" />
        <span>Chargement de la session...</span>
      </main>
    )
  }

  return <Navigate to={user ? homeFor(user.role) : '/connexion'} replace />
}

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<RootRedirect />} />
        <Route path="/connexion" element={<Login />} />
        <Route path="/inscription" element={<RegisterPlaceholder />} />

        <Route element={<ProtectedRoute allowedRoles={['ETUDIANT']} />}>
          <Route path="/etudiant/reclamations" element={<StudentHomePlaceholder />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['RESPONSABLE']} />}>
          <Route path="/responsable" element={<ResponsibleHomePlaceholder />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminHomePlaceholder />} />
        </Route>

        <Route path="*" element={<RootRedirect />} />
      </Routes>
    </>
  )
}
