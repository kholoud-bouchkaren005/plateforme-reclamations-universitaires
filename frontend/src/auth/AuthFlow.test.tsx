import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HttpResponse, delay, http } from 'msw'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import App from '../App'
import { DEMO_PASSWORD } from '../mocks/data'
import { server } from '../mocks/server'
import { AuthProvider, useAuth } from './AuthContext'

function renderApp(initialEntries: string[] = ['/connexion']) {
  return render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={initialEntries}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

async function submitLogin(email: string, password: string) {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText(/adresse e-mail/i), email)
  await user.type(screen.getByLabelText(/mot de passe/i), password)
  await user.click(screen.getByRole('button', { name: /se connecter/i }))
  return user
}

describe('Authentification MSW et routage par rôle', () => {
  it.each([
    {
      email: 'salma.alami@demo.local',
      expectedHeading: /mes réclamations/i,
      expectedNav: /salma alami/i,
      expectedLink: /mes réclamations/i,
    },
    {
      email: 'nadia.chraibi@demo.local',
      expectedHeading: /espace responsable/i,
      expectedNav: /nadia chraibi/i,
      expectedLink: /réclamations du service/i,
    },
    {
      email: 'omar.tazi@demo.local',
      expectedHeading: /espace administrateur/i,
      expectedNav: /omar tazi/i,
      expectedLink: /administration/i,
    },
  ])(
    'redirige $email vers son espace après connexion',
    async ({ email, expectedHeading, expectedNav, expectedLink }) => {
      renderApp(['/connexion'])
      await submitLogin(email, DEMO_PASSWORD)

      expect(await screen.findByRole('heading', { name: expectedHeading })).toBeInTheDocument()
      expect(screen.getByText(expectedNav)).toBeInTheDocument()
      expect(screen.getByRole('link', { name: expectedLink })).toBeInTheDocument()
      expect(screen.getByLabelText(/notifications/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /déconnexion/i })).toBeInTheDocument()
    },
  )

  it('affiche une alerte générique si les identifiants sont invalides', async () => {
    renderApp(['/connexion'])
    await submitLogin('salma.alami@demo.local', 'mauvais-mot-de-passe')

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Adresse e-mail ou mot de passe incorrect')
    expect(screen.getByRole('heading', { name: /connexion/i })).toBeInTheDocument()
  })

  it('désactive le bouton Se connecter pendant la requête', async () => {
    server.use(
      http.post('/api/auth/login', async () => {
        await delay(80)
        return HttpResponse.json({ detail: 'Invalide' }, { status: 400 })
      }),
    )

    renderApp(['/connexion'])
    const user = userEvent.setup()
    await user.type(await screen.findByLabelText(/adresse e-mail/i), 'salma.alami@demo.local')
    await user.type(screen.getByLabelText(/mot de passe/i), DEMO_PASSWORD)

    const submitButton = screen.getByRole('button', { name: /se connecter/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /connexion en cours/i })).toBeDisabled()
    })
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Adresse e-mail ou mot de passe incorrect',
    )
  })

  it.each(['/etudiant/reclamations', '/responsable', '/admin'])(
    'redirige vers /connexion quand %s est visité sans session',
    async (protectedPath) => {
      renderApp([protectedPath])

      expect(await screen.findByRole('heading', { name: /connexion/i })).toBeInTheDocument()
    },
  )

  it("redirige vers l'accueil du rôle lors d'un accès direct à un autre espace", async () => {
    const firstRender = renderApp(['/connexion'])
    await submitLogin('salma.alami@demo.local', DEMO_PASSWORD)
    expect(await screen.findByRole('heading', { name: /mes réclamations/i })).toBeInTheDocument()
    firstRender.unmount()

    renderApp(['/admin'])
    expect(await screen.findByRole('heading', { name: /mes réclamations/i })).toBeInTheDocument()
  })

  it('restaure la session au rechargement via /api/auth/me et permet la déconnexion', async () => {
    const firstRender = renderApp(['/connexion'])
    const user = await submitLogin('nadia.chraibi@demo.local', DEMO_PASSWORD)
    expect(await screen.findByRole('heading', { name: /espace responsable/i })).toBeInTheDocument()
    firstRender.unmount()

    renderApp(['/responsable'])
    expect(await screen.findByRole('heading', { name: /espace responsable/i })).toBeInTheDocument()
    expect(screen.getByText(/nadia chraibi/i)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /déconnexion/i }))
    expect(await screen.findByRole('heading', { name: /connexion/i })).toBeInTheDocument()
  })

  it("permet d'accéder à la page provisoire d'inscription depuis /connexion", async () => {
    renderApp(['/connexion'])
    const user = userEvent.setup()
    await user.click(await screen.findByRole('link', { name: /créer un compte/i }))

    expect(
      await screen.findByRole('heading', { name: /inscription étudiant/i }),
    ).toBeInTheDocument()
  })

  it('lève une erreur si useAuth est utilisé hors AuthProvider', () => {
    function BrokenConsumer() {
      useAuth()
      return null
    }

    expect(() => render(<BrokenConsumer />)).toThrow(/AuthProvider/i)
  })
})
