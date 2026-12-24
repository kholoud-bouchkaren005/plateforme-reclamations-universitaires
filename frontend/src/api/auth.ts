import { apiFetch } from './client'
import type { LoginPayload, User } from './types'

/**
 * Hypothèse provisoire (SCRUM-79 partie 1) tant que backend/apps/comptes/api/
 * et schema.d.ts ne définissent pas encore les routes d'authentification :
 * - POST /api/auth/login -> { id, nom, prenom, email, role }
 * - POST /api/auth/logout
 * - GET /api/auth/me -> { id, nom, prenom, email, role } (401 si non connecté)
 */
export function login(payload: LoginPayload): Promise<User> {
  return apiFetch<User>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function logout(): Promise<void> {
  return apiFetch<void>('/api/auth/logout', {
    method: 'POST',
  })
}

export function me(): Promise<User> {
  return apiFetch<User>('/api/auth/me')
}
