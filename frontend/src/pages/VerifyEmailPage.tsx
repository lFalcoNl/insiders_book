import { t } from '../i18n'
import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { resendVerification, verifyEmail } from '../api/auth'
import { getErrorCode, getErrorMessage } from '../api/errors'
import { AuthCard } from '../components/layout/AuthCard'
import { Button } from '../components/ui/Button'
import { CodeInput } from '../components/ui/CodeInput'
import { FieldMessage } from '../components/ui/FieldMessage'
import { useCountdown } from '../hooks/useCountdown'
import { usePageTitle } from '../hooks/usePageTitle'
import { useShake } from '../hooks/useShake'
import { useAuthStore } from '../store/auth'
import { TextLink } from '../components/ui/TextLink'

const CODE_LENGTH = 6
const RESEND_SECONDS = 60

export const VerifyEmailPage = () => {
  usePageTitle('Confirm email')
  const navigate = useNavigate()
  const location = useLocation()
  const email = (location.state as { email?: string } | null)?.email
  const setSession = useAuthStore((state) => state.setSession)
  const [code, setCode] = useState('')
  const [scope, shake] = useShake<HTMLDivElement>()
  const [secondsLeft, setSecondsLeft] = useCountdown(RESEND_SECONDS)

  const verification = useMutation({
    meta: { inlineError: true },
    mutationFn: verifyEmail,
    onSuccess: ({ token, user }) => {
      setSession(token, user)
      navigate('/books', { replace: true })
    },
    onError: (error) => {
      if (getErrorCode(error) === 'ALREADY_VERIFIED') {
        navigate('/login', { replace: true })
        return
      }
      setCode('')
      shake()
    },
  })

  const resend = useMutation({
    meta: { inlineError: true },
    mutationFn: () => resendVerification(email ?? ''),
    onSuccess: () => {
      verification.reset()
      setSecondsLeft(RESEND_SECONDS)
    },
  })

  if (!email) {
    return <Navigate to="/register" replace />
  }

  const handleChange = (value: string) => {
    setCode(value)
    if (verification.isError) verification.reset()
    if (value.length === CODE_LENGTH) verification.mutate({ email, code: value })
  }

  return (
    <AuthCard
      title={t('Check your email')}
      subtitle={t('We sent a 6 digit code to {email}', { email })}
      footer={<TextLink to="/login">{t('Back to log in')}</TextLink>}
    >
      <div ref={scope}>
        <CodeInput
          value={code}
          invalid={verification.isError}
          disabled={verification.isPending}
          onChange={handleChange}
        />
      </div>
      <FieldMessage
        message={
          verification.isError
            ? getErrorMessage(verification.error)
            : resend.isError
              ? getErrorMessage(resend.error)
              : null
        }
      />
      <FieldMessage
        tone="hint"
        message={
          resend.isSuccess && secondsLeft > RESEND_SECONDS - 5
            ? t('A new code is on its way')
            : null
        }
      />
      <Button
        type="button"
        variant="secondary"
        loading={resend.isPending}
        disabled={secondsLeft > 0}
        onClick={() => resend.mutate()}
        fullWidth
        className="mt-6"
      >
        {secondsLeft > 0
          ? t('Send a new code in {seconds} s', { seconds: secondsLeft })
          : t('Send a new code')}
      </Button>
    </AuthCard>
  )
}
