import { escapeHtml } from '../../lib/mailer';

type Person = { name: string; email: string };
type BookSummary = { title: string; author: string };

type ExchangeEmailInput = {
  requester: Person;
  requestedBook: BookSummary;
  requesterBooks: BookSummary[];
};

const bookLine = ({ title, author }: BookSummary) => `${title} by ${author}`;

export const buildExchangeEmail = ({ requester, requestedBook, requesterBooks }: ExchangeEmailInput) => {
  const subject = `${requester.name} wants to exchange for "${requestedBook.title}"`;

  const text = [
    `${requester.name} (${requester.email}) would like to exchange for your book "${bookLine(requestedBook)}".`,
    '',
    requesterBooks.length > 0
      ? `Books ${requester.name} can offer:\n${requesterBooks.map((book) => `- ${bookLine(book)}`).join('\n')}`
      : `${requester.name} has not added any books yet.`,
    '',
    `Reply to this email to arrange the exchange.`
  ].join('\n');

  const offered =
    requesterBooks.length > 0
      ? `<p>Books ${escapeHtml(requester.name)} can offer:</p><ul>${requesterBooks
          .map((book) => `<li>${escapeHtml(bookLine(book))}</li>`)
          .join('')}</ul>`
      : `<p>${escapeHtml(requester.name)} has not added any books yet.</p>`;

  const html = `<p><strong>${escapeHtml(requester.name)}</strong> (${escapeHtml(requester.email)}) would like to exchange for your book <strong>${escapeHtml(bookLine(requestedBook))}</strong>.</p>${offered}<p>Reply to this email to arrange the exchange.</p>`;

  return { subject, text, html };
};
