import type { AuthResponse } from '../types'
import { apiClient } from './client'

export type LoginPayload = { email: string; password: string }
export type RegisterPayload = LoginPayload & { name: string }

export const login = async (payload: LoginPayload): Promise<AuthResponse> =>
  (await apiClient.post<AuthResponse>('/auth/login', payload)).data

export type RegisterResponse = { email: string; needsVerification: boolean }

export const register = async (payload: RegisterPayload): Promise<RegisterResponse> =>
  (await apiClient.post<RegisterResponse>('/auth/register', payload)).data

export const verifyEmail = async (payload: {
  email: string
  code: string
}): Promise<AuthResponse> =>
  (await apiClient.post<AuthResponse>('/auth/verify-email', payload)).data

export const resendVerification = async (email: string): Promise<void> => {
  await apiClient.post('/auth/resend-verification', { email })
}

export const requestPasswordReset = async (email: string): Promise<void> => {
  await apiClient.post('/auth/forgot-password', { email })
}

export const resetPassword = async (payload: {
  token: string
  password: string
}): Promise<void> => {
  await apiClient.post('/auth/reset-password', payload)
}
