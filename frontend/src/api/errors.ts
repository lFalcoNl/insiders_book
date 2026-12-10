import axios from 'axios'

type ApiErrorBody = {
  message?: string
  fields?: Record<string, string>
}

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    return error.response?.data?.message ?? 'Cannot reach the server'
  }
  return 'Something went wrong'
}

export const isConflictError = (error: unknown): boolean =>
  axios.isAxiosError(error) && error.response?.status === 409
