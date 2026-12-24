export type ApiHealth = { status: 'ok' }

export type UserRole = 'ETUDIANT' | 'RESPONSABLE' | 'ADMIN'

export interface User {
  id: number
  nom: string
  prenom: string
  email: string
  role: UserRole
}

export interface LoginPayload {
  email: string
  password: string
}
