import { t } from '../i18n'
import axios from 'axios'

type ApiErrorBody = {
  message?: string
  code?: string
  fields?: Record<string, string>
}

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    return t(
      error.response?.data?.message ??
        'Cannot reach the server. It may be starting up, try again in a moment.',
    )
  }
  return t('Something went wrong')
}

export const isRetryableError = (error: unknown): boolean =>
  axios.isAxiosError(error) && (!error.response || error.response.status >= 500)

export const isConflictError = (error: unknown): boolean =>
  axios.isAxiosError(error) && error.response?.status === 409

export const getErrorCode = (error: unknown): string | undefined =>
  axios.isAxiosError<ApiErrorBody>(error) ? error.response?.data?.code : undefined
