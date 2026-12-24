const DAY = 24 * 60 * 60 * 1000;
const MAX_DAYS = 999;

const toTime = (isoDate?: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(isoDate || '') ? Date.parse(`${isoDate}T00:00:00Z`) : NaN;

const DUE_NOW = /^(?:(?:payment )?due |payable )?(?:(?:up)?on receipt|immediate(?:ly)?)$/;
const DUE_IN_DAYS = /^(?:(?:net|within|in|due in|due within|payment (?:due )?(?:in|within))[\s-]*)?(\d{1,3})(?:[\s-]*days?)?$/;

/**
 * Days allowed by terms such as "Net 60 Days", "Within 7 days" or "Due on receipt".
 * Null for free text such as "50% advance", which says nothing definite about the due date.
 */
export function getTermsDays(terms?: string): number | null {
  const value = (terms || '').trim().toLowerCase().replace(/\.$/, '');
  if (DUE_NOW.test(value)) return 0;
  if (/^\d+$/.test(value)) return null;
  const match = value.match(DUE_IN_DAYS);
  return match ? Number(match[1]) : null;
}

/** The due date these terms give, or null when the terms don't name a number of days. */
export function dueDateForTerms(terms: string | undefined, issueDate: string | undefined): string | null {
  const days = getTermsDays(terms);
  const issued = toTime(issueDate);
  if (days === null || Number.isNaN(issued)) return null;
  return new Date(issued + days * DAY).toISOString().slice(0, 10);
}

/** Terms that match a due date someone picked. Null when the dates can't be described that way. */
export function termsForDueDate(issueDate: string | undefined, dueDate: string | undefined): string | null {
  const days = Math.round((toTime(dueDate) - toTime(issueDate)) / DAY);
  if (Number.isNaN(days) || days < 0 || days > MAX_DAYS) return null;
  if (days === 0) return 'Due on receipt';
  return `Net ${days} ${days === 1 ? 'Day' : 'Days'}`;
}
