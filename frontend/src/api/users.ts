import type { AdminUser, Role, User } from '../types'
import { apiClient } from './client'

export type UserPayload = {
  name: string
  email: string
  role: Role
  password?: string
}

export const getUsers = async (): Promise<AdminUser[]> =>
  (await apiClient.get<AdminUser[]>('/admin/users')).data

export const createUser = async (payload: UserPayload & { password: string }): Promise<User> =>
  (await apiClient.post<User>('/admin/users', payload)).data

export const updateUser = async (id: string, payload: UserPayload): Promise<User> =>
  (await apiClient.patch<User>(`/admin/users/${id}`, payload)).data

export const deleteUser = async (id: string): Promise<void> => {
  await apiClient.delete(`/admin/users/${id}`)
}
