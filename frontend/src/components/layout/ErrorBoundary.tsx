import { Component, type ErrorInfo, type ReactNode } from 'react'
import Owl from '../mascot/Owl'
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
        <Owl mode="idle" progress={0} />
        <h1 className="mt-2 text-title-2 font-bold tracking-tight">Something went wrong</h1>
        <p className="mt-1 mb-6 text-subhead text-muted">Reload the page to try again</p>
        <Button onClick={() => window.location.reload()}>Reload page</Button>
      </main>
    )
  }
}
