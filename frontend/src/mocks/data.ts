import type { User } from '../api/types'

export const DEMO_PASSWORD = 'Demo1234!'

export const DEMO_USERS: readonly User[] = [
  {
    id: 1,
    nom: 'Alami',
    prenom: 'Salma',
    email: 'salma.alami@demo.local',
    role: 'ETUDIANT',
  },
  {
    id: 2,
    nom: 'Bennani',
    prenom: 'Youssef',
    email: 'youssef.bennani@demo.local',
    role: 'ETUDIANT',
  },
  {
    id: 3,
    nom: 'Chraibi',
    prenom: 'Nadia',
    email: 'nadia.chraibi@demo.local',
    role: 'RESPONSABLE',
  },
  {
    id: 4,
    nom: 'El Fassi',
    prenom: 'Karim',
    email: 'karim.elfassi@demo.local',
    role: 'RESPONSABLE',
  },
  {
    id: 5,
    nom: 'Tazi',
    prenom: 'Omar',
    email: 'omar.tazi@demo.local',
    role: 'ADMIN',
  },
]

export function findDemoUserByEmail(email: string): User | undefined {
  const normalized = email.trim().toLowerCase()
  return DEMO_USERS.find((user) => user.email.toLowerCase() === normalized)
}

export function findDemoUserById(id: number): User | undefined {
  return DEMO_USERS.find((user) => user.id === id)
}
