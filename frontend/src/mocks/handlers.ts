import { http, HttpResponse } from 'msw'
import type { LoginPayload } from '../api/types'
import { DEMO_PASSWORD, findDemoUserByEmail, findDemoUserById } from './data'

const SESSION_STORAGE_KEY = 'reclamations_msw_session_user_id'
let activeUserId: number | null = null

function readPersistedUserId(): number | null {
  if (activeUserId !== null) {
    return activeUserId
  }
  try {
    const raw = globalThis.sessionStorage?.getItem(SESSION_STORAGE_KEY)
    if (!raw) return null
    const parsed = Number(raw)
    return Number.isInteger(parsed) ? parsed : null
  } catch {
    return null
  }
}

function writePersistedUserId(userId: number | null): void {
  activeUserId = userId
  try {
    if (userId === null) {
      globalThis.sessionStorage?.removeItem(SESSION_STORAGE_KEY)
    } else {
      globalThis.sessionStorage?.setItem(SESSION_STORAGE_KEY, String(userId))
    }
  } catch {
    // Ignorer si sessionStorage est indisponible
  }
}

export function resetMockAuth(): void {
  writePersistedUserId(null)
}

/**
 * Handlers MSW provisoires (SCRUM-79 partie 1) alignés sur le contrat hypothétique :
 * POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me.
 */
export const handlers = [
  http.get('/api/v1/health/', () => HttpResponse.json({ status: 'ok' })),

  http.post('/api/auth/login', async ({ request }) => {
    const body = (await request.json().catch(() => null)) as Partial<LoginPayload> | null
    const email = typeof body?.email === 'string' ? body.email : ''
    const password = typeof body?.password === 'string' ? body.password : ''

    const user = findDemoUserByEmail(email)
    if (!user || password !== DEMO_PASSWORD) {
      return HttpResponse.json(
        { detail: 'Adresse e-mail ou mot de passe incorrect.' },
        { status: 400 },
      )
    }

    writePersistedUserId(user.id)
    return HttpResponse.json(user, { status: 200 })
  }),

  http.get('/api/auth/me', () => {
    const userId = readPersistedUserId()
    const user = userId !== null ? findDemoUserById(userId) : undefined
    if (!user) {
      return HttpResponse.json({ detail: 'Authentification requise.' }, { status: 401 })
    }
    return HttpResponse.json(user, { status: 200 })
  }),

  http.post('/api/auth/logout', () => {
    writePersistedUserId(null)
    return new HttpResponse(null, { status: 204 })
  }),
]
