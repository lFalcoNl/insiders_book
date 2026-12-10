import { useEffect } from 'react'
import { t, useLocaleStore } from '../i18n'

const APP_NAME = 'Book Exchange'

export const usePageTitle = (title?: string) => {
  const locale = useLocaleStore((state) => state.locale)

  useEffect(() => {
    document.title = title ? `${t(title)} | ${APP_NAME}` : APP_NAME
  }, [title, locale])
}
