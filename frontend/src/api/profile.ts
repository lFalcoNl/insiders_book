import type { Profile, User } from '../types'
import { apiClient } from './client'

export type UpdateProfilePayload = {
  name: string
  email: string
  avatarUrl?: string
  image?: File
}

export const getProfile = async (): Promise<Profile> =>
  (await apiClient.get<Profile>('/profile')).data

export const updateProfile = async ({
  image,
  avatarUrl,
  ...fields
}: UpdateProfilePayload): Promise<User> => {
  const formData = new FormData()
  Object.entries(fields).forEach(([key, value]) => formData.append(key, value))
  if (image) {
    formData.append('image', image)
  } else if (avatarUrl) {
    formData.append('avatarUrl', avatarUrl)
  }
  return (await apiClient.patch<User>('/profile', formData)).data
}
