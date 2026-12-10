import type { AuthResponse } from '../types'
import { apiClient } from './client'

export type LoginPayload = { email: string; password: string }
export type RegisterPayload = LoginPayload & { name: string }

export const login = async (payload: LoginPayload): Promise<AuthResponse> =>
  (await apiClient.post<AuthResponse>('/auth/login', payload)).data

export const register = async (payload: RegisterPayload): Promise<AuthResponse> =>
  (await apiClient.post<AuthResponse>('/auth/register', payload)).data

export const requestPasswordReset = async (email: string): Promise<void> => {
  await apiClient.post('/auth/forgot-password', { email })
}

export const resetPassword = async (payload: {
  token: string
  password: string
}): Promise<void> => {
  await apiClient.post('/auth/reset-password', payload)
}
