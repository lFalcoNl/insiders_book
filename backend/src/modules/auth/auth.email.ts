import { escapeHtml } from '../../lib/mailer';

type PasswordResetEmailInput = {
  name: string;
  resetUrl: string;
};

export const buildPasswordResetEmail = ({ name, resetUrl }: PasswordResetEmailInput) => ({
  subject: 'Reset your Book Exchange password',
  text: `Hi ${name},\n\nUse this link to choose a new password. It expires in 1 hour:\n${resetUrl}\n\nIf you did not ask for this, you can ignore this email.`,
  html: `<p>Hi ${escapeHtml(name)},</p><p><a href="${escapeHtml(resetUrl)}">Choose a new password</a>. The link expires in 1 hour.</p><p>If you did not ask for this, you can ignore this email.</p>`
});
