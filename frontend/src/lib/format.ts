import { getLocale } from '../i18n'
const formatters = {
  en: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
  uk: new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'short', year: 'numeric' }),
}

export const formatDate = (value: string) => formatters[getLocale()].format(new Date(value))
