// lib/data/dueDate.ts
// The one definition of "when is this due" and "is it overdue".
//
// An invoice is overdue only when today is after its due date and it is
// unpaid. Nothing else makes an invoice overdue: not how long ago it was
// issued, not its status label. Every screen, email and MCP tool calls the
// functions here, so they cannot disagree.
//
// Pure functions with no imports, so client components can use them too.

/** Used when an invoice has no due date and its terms say nothing useful. */
export const DEFAULT_TERMS_DAYS = 30

const DAY_MS = 24 * 60 * 60 * 1000

export type DueDateInput = {
  status?: string | null
  due_date?: string | null
  date_issued?: string | null
  payment_terms?: string | null
}

/** Calendar day (YYYY-MM-DD) of a date or timestamp string, or null if unreadable. */
function calendarDay(value: string | Date | null | undefined): string | null {
  if (!value) return null
  const text = typeof value === 'string' ? value.trim() : value.toISOString()
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) return text.slice(0, 10)
  const parsed = new Date(text)
  return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString().slice(0, 10)
}

function dayNumber(day: string): number {
  return Math.floor(new Date(`${day}T00:00:00Z`).getTime() / DAY_MS)
}

/**
 * Days to add to the issue date for a payment terms string.
 * Understands "Net 30 (due after 30 days)", "Net 15", "Due on receipt".
 * Anything else (including MCP's "Due 2026-11-08", which already has a due
 * date) falls back to the default.
 */
export function termsToDays(terms: string | null | undefined): number {
  if (!terms) return DEFAULT_TERMS_DAYS
  if (/due on receipt/i.test(terms)) return 0
  const net = terms.match(/net\s*(\d{1,3})/i)
  if (net) return Number(net[1])
  return DEFAULT_TERMS_DAYS
}

/**
 * The date payment is due, as YYYY-MM-DD, or null if the invoice has no
 * readable issue date to count from.
 *   1. its own due_date
 *   2. else issue date + its payment terms
 *   3. else issue date + 30 days
 */
export function effectiveDueDate(invoice: DueDateInput): string | null {
  const own = calendarDay(invoice.due_date)
  if (own) return own

  const issued = calendarDay(invoice.date_issued)
  if (!issued) return null

  const due = new Date(`${issued}T00:00:00Z`)
  due.setUTCDate(due.getUTCDate() + termsToDays(invoice.payment_terms))
  return due.toISOString().slice(0, 10)
}

/** Whole days past the due date. Null when not past due, paid, or undated. */
export function daysPastDue(invoice: DueDateInput, now: Date = new Date()): number | null {
  if (invoice.status !== 'pending') return null
  const due = effectiveDueDate(invoice)
  const today = calendarDay(now)
  if (!due || !today) return null

  const days = dayNumber(today) - dayNumber(due)
  return days > 0 ? days : null
}

/** Overdue: sent, unpaid, and today is after the due date. */
export function isOverdue(invoice: DueDateInput, now: Date = new Date()): boolean {
  return daysPastDue(invoice, now) !== null
}

/** The same rule for one milestone, using its own due date if it has one. */
export function isMilestoneOverdue(
  milestone: { status?: string | null; due_date?: string | null },
  invoice: DueDateInput,
  now: Date = new Date()
): boolean {
  if (milestone.status === 'paid' || invoice.status !== 'pending') return false
  return isOverdue({ ...invoice, due_date: milestone.due_date || invoice.due_date }, now)
}
