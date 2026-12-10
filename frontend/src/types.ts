export type Role = 'USER' | 'ADMIN'

export type User = {
  id: string
  name: string
  email: string
  role: Role
  avatarUrl: string | null
  createdAt: string
}

export type AuthResponse = {
  token: string
  user: User
}
