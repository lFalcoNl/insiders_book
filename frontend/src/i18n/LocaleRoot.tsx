import { Fragment, type ReactNode } from 'react'
import { useLocaleStore } from './index'

export const LocaleRoot = ({ children }: { children: ReactNode }) => {
  const locale = useLocaleStore((state) => state.locale)
  return <Fragment key={locale}>{children}</Fragment>
}
