import { z } from 'zod'

export const PASSWORD_MIN = 8
export const PASSWORD_MAX = 72
export const EMAIL_MAX = 254

export type PasswordRule = {
  id: string
  label: string
  test: (value: string) => boolean
}

export const PASSWORD_RULES: PasswordRule[] = [
  {
    id: 'length',
    label: `At least ${PASSWORD_MIN} characters`,
    test: (value) => value.length >= PASSWORD_MIN && value.length <= PASSWORD_MAX,
  },
  { id: 'upper', label: 'An uppercase letter', test: (value) => /\p{Lu}/u.test(value) },
  { id: 'lower', label: 'A lowercase letter', test: (value) => /\p{Ll}/u.test(value) },
  { id: 'number', label: 'A number', test: (value) => /\d/.test(value) },
  {
    id: 'special',
    label: 'A special character',
    test: (value) => /[^\p{L}\p{N}\s]/u.test(value),
  },
]

export const emailSchema = z
  .string()
  .trim()
  .min(1, 'Enter your email')
  .max(EMAIL_MAX, 'Email is too long')
  .pipe(z.email('Enter a valid email address'))

export const newPasswordSchema = z.string().superRefine((value, ctx) => {
  if (!value) {
    ctx.addIssue({ code: 'custom', message: 'Choose a password' })
    return
  }
  const failed = PASSWORD_RULES.find((rule) => !rule.test(value))
  if (failed) {
    ctx.addIssue({ code: 'custom', message: `Password needs ${failed.label.toLowerCase()}` })
  }
})
