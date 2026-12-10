import { t } from '../i18n'
import { useEffect } from 'react'

const APP_NAME = 'Book Exchange'

export const usePageTitle = (title?: string) => {
  useEffect(() => {
    document.title = title ? `${t(title)} | ${t(APP_NAME)}` : t(APP_NAME)
  }, [title])
}
