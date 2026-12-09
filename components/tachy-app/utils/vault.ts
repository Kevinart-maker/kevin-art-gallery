export type PhaseStatus = 'unlocked' | 'current' | 'locked'

export interface VaultMilestone {
  id?: string
  name: string
  description?: string | null
  total: number
  status?: string | null
  paid_at?: string | null
  order_index?: number | null
}

export interface VaultPhase {
  id?: string
  phaseNumber: number
  name: string
  description: string | null
  amount: number
  status: PhaseStatus
  paidAt: string | null
}

/**
 * Classifies each milestone into unlocked (paid) / current (the first unpaid
 * one, i.e. what's actively due) / locked (everything after that). Only one
 * phase can ever be "current" — this is what drives both the vault timeline
 * and the amount-due card, so it must be a single source of truth.
 * Passing the invoice status lets a settled invoice unlock every phase.
 */
export function getVaultPhases(
  milestones: VaultMilestone[] | null | undefined,
  invoiceStatus?: string | null
): VaultPhase[] {
  const sorted = [...(milestones || [])].sort(
    (a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)
  )

  // A freelancer can settle an invoice outside the milestone flow (the
  // "mark as paid" action sets invoices.status without touching each
  // milestone row). Treat that as everything unlocked, otherwise the vault
  // contradicts the summary card by still demanding payment.
  const invoiceSettled = invoiceStatus === 'paid'

  let currentAssigned = false

  return sorted.map((m, i) => {
    const isPaid = invoiceSettled || m.status === 'paid'
    let status: PhaseStatus
    if (isPaid) {
      status = 'unlocked'
    } else if (!currentAssigned) {
      status = 'current'
      currentAssigned = true
    } else {
      status = 'locked'
    }

    return {
      id: m.id,
      phaseNumber: i + 1,
      name: m.name,
      description: m.description ?? null,
      amount: m.total || 0,
      status,
      paidAt: m.paid_at ?? null,
    }
  })
}

export function getCurrentPhase(phases: VaultPhase[]): VaultPhase | null {
  return phases.find((p) => p.status === 'current') || null
}

export function isFullyPaid(phases: VaultPhase[], invoiceStatus?: string | null): boolean {
  if (invoiceStatus === 'paid') return true
  if (phases.length === 0) return false
  return phases.every((p) => p.status === 'unlocked')
}

/**
 * Amount due always resolves to the current milestone's total when one
 * exists, falling back to the full invoice total when there are no
 * milestones at all (a single-payment invoice).
 */
export function getAmountDue(
  phases: VaultPhase[],
  grandTotal: number,
  invoiceStatus?: string | null
): number {
  if (isFullyPaid(phases, invoiceStatus)) return 0

  const current = getCurrentPhase(phases)
  if (current) return current.amount
  if (phases.length === 0) return grandTotal || 0

  const paid = phases
    .filter((p) => p.status === 'unlocked')
    .reduce((sum, p) => sum + p.amount, 0)
  return Math.max(0, (grandTotal || 0) - paid)
}

/**
 * Button copy follows what the client will actually see on the checkout
 * screen. Both supported gateways open a card form, and anything
 * unrecognised settles on Stripe, so the label is the same either way.
 */
export function getGatewayLabel(): string {
  return 'Pay via Card'
}

/**
 * Names the processor actually handling the redirect, so the trust line
 * never credits a provider that isn't taking the payment.
 */
export function getProcessorName(gateway?: string | null): string {
  return gateway === 'paystack' ? 'Paystack' : 'Stripe'
}

/**
 * "Last updated" reflects the most recent real event on the invoice
 * (a payment, a milestone settling, the link being shared) rather than
 * the page's render time, so it stays meaningful across repeat visits.
 */
export function getLastUpdatedAt(
  invoice: {
    paid_at?: string | null
    link_shared_at?: string | null
    date_issued?: string | null
  },
  milestones: VaultMilestone[] | null | undefined
): Date | null {
  const candidates: (string | null | undefined)[] = [
    invoice.paid_at,
    invoice.link_shared_at,
    invoice.date_issued,
    ...(milestones || []).map((m) => m.paid_at),
  ]

  const dates = candidates
    .filter((d): d is string => !!d)
    .map((d) => new Date(d))
    .filter((d) => !isNaN(d.getTime()))

  if (dates.length === 0) return null
  return new Date(Math.max(...dates.map((d) => d.getTime())))
}

/**
 * Renders a "Today, 14:22 UTC" / "12 Mar 2026, 14:22 UTC" style label.
 * Always formatted in UTC so the printed label matches what it claims,
 * regardless of the viewer's local timezone. `now` is injectable for tests.
 */
export function formatLastUpdated(date: Date, now: Date = new Date()): string {
  const sameUtcDay =
    date.getUTCFullYear() === now.getUTCFullYear() &&
    date.getUTCMonth() === now.getUTCMonth() &&
    date.getUTCDate() === now.getUTCDate()

  const time = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: 'UTC',
  }).format(date)

  if (sameUtcDay) return `Today, ${time} UTC`

  const day = new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)

  return `${day}, ${time} UTC`
}
