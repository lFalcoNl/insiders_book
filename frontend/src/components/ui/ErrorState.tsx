import { t } from '../../i18n'
import { getErrorMessage } from '../../api/errors'
import { Button } from './Button'
import { AlertIcon } from './Icons'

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
    <span className="mb-3 flex size-14 items-center justify-center rounded-full bg-danger/10 text-danger">
      <AlertIcon className="size-7!" />
    </span>
    <p className="text-title font-semibold">{title}</p>
    <p className="mt-1 mb-6 max-w-sm text-subhead text-muted">{getErrorMessage(error)}</p>
    <Button variant="secondary" loading={isRetrying} onClick={onRetry}>
      {t('Try again')}
    </Button>
  </div>
)
