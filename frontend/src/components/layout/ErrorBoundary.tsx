import { t } from '../../i18n'
import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertIcon } from '../ui/Icons'
import { Button } from '../ui/Button'

type ErrorBoundaryProps = {
  children: ReactNode
}

type ErrorBoundaryState = {
  hasError: boolean
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-4 text-center font-sans">
        <span className="mb-3 flex size-14 items-center justify-center rounded-full bg-danger/10 text-danger">
          <AlertIcon className="size-7!" />
        </span>
        <h1 className="text-title-2 font-bold tracking-tight">{t('Something went wrong')}</h1>
        <p className="mt-1 mb-6 text-subhead text-muted">{t('Reload the page to try again')}</p>
        <Button onClick={() => window.location.reload()}>{t('Reload page')}</Button>
      </main>
    )
  }
}
