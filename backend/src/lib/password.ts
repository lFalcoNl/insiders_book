import { z } from 'zod';

const PASSWORD_RULES: Array<{ label: string; test: (value: string) => boolean }> = [
  { label: 'at least 8 characters', test: (value) => value.length >= 8 && value.length <= 72 },
  { label: 'an uppercase letter', test: (value) => /\p{Lu}/u.test(value) },
  { label: 'a lowercase letter', test: (value) => /\p{Ll}/u.test(value) },
  { label: 'a number', test: (value) => /\d/.test(value) },
  { label: 'a special character', test: (value) => /[^\p{L}\p{N}\s]/u.test(value) }
];

export const newPasswordSchema = z.string().superRefine((value, ctx) => {
  const failed = PASSWORD_RULES.find((rule) => !rule.test(value));
  if (failed) {
    ctx.addIssue({ code: 'custom', message: `Password needs ${failed.label}` });
  }
});
