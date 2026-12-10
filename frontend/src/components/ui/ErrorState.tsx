import { getErrorMessage } from '../../api/errors'
import Owl from '../mascot/Owl'
import { Button } from './Button'

type ErrorStateProps = {
  title: string
  error: unknown
  onRetry: () => void
  isRetrying?: boolean
}

export const ErrorState = ({ title, error, onRetry, isRetrying = false }: ErrorStateProps) => (
  <div
    role="alert"
    data-glass-content
    className="flex flex-col items-center rounded-md bg-surface px-4 py-12 text-center"
  >
    <Owl mode="idle" progress={0} />
    <p className="mt-2 text-title font-semibold">{title}</p>
    <p className="mt-1 mb-6 max-w-sm text-subhead text-muted">{getErrorMessage(error)}</p>
    <Button variant="secondary" loading={isRetrying} onClick={onRetry}>
      Try again
    </Button>
  </div>
)
