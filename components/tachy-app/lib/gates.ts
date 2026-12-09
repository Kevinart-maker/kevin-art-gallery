// lib/gates.ts
// Feature gate utilities for the Free / Pro / Trial tiers.
// These determine which features are accessible based on the resolved plan.
//
// The first-client rule lives here and nowhere else: a user's first client is
// free. Invoices to that client never hit Pro limits or paywalls. The limits
// start from their second client.

import type { PlanType } from './plan'

/** Free plan allows this many clients. The first one, with every feature. */
export const FREE_PLAN_CLIENT_LIMIT = 1

type ClientStamp = { id: string; created_at?: string | null }

/**
 * The user's first client: the one with the earliest created_at. Going by the
 * timestamp rather than list position means deleting or adding a later client
 * cannot change which one is first.
 */
export const getFirstClientId = (clients: ClientStamp[]): string | null => {
  let first: ClientStamp | null = null
  for (const client of clients) {
    if (!client.created_at) continue
    if (!first || client.created_at < (first.created_at as string)) first = client
  }
  return first?.id ?? null
}

/**
 * Whether an invoice for this client is exempt from Pro limits.
 * `clientId` is null for an invoice whose client is not saved yet; that client
 * is the user's first only when they have no clients at all.
 */
export const isFirstClientFree = (
  clients: ClientStamp[],
  clientId: string | null | undefined
): boolean => {
  if (!clientId) return clients.length === 0
  return clientId === getFirstClientId(clients)
}

/**
 * Whether the user can add another client.
 * Free tier: one client (the free first client). Trial/Pro: unlimited.
 */
export const canAddClient = (plan: PlanType, existingClientCount: number): boolean => {
  if (plan === 'pro' || plan === 'trial') return true
  return existingClientCount < FREE_PLAN_CLIENT_LIMIT
}

/**
 * Whether Pro-only invoice controls (late payment interest, tax reserve) are
 * available on an invoice. Pro and trial always; Free only for the first client.
 */
export const canUseProInvoiceControls = (plan: PlanType, firstClientFree: boolean): boolean => {
  if (plan === 'pro' || plan === 'trial') return true
  return firstClientFree
}

// ---------------------------------------------------------------------------
// Not wired to anything yet. These describe limits the product does not
// enforce today. Do not rely on them until they are connected.
// ---------------------------------------------------------------------------

/** Not wired. Free tier milestone cap. */
export const canAddMilestone = (plan: PlanType, activeMilestoneCount: number): boolean => {
  if (plan === 'pro' || plan === 'trial') return true
  return activeMilestoneCount < 3
}

/** Not wired. UK statutory late payment enforcement, Pro/Trial only. */
export const canEnforceLatePayment = (plan: PlanType): boolean => {
  return plan === 'pro' || plan === 'trial'
}

/** Not wired. Removing "Powered by Tachy" branding, Pro only (not trial). */
export const canRemoveBranding = (plan: PlanType): boolean => {
  return plan === 'pro'
}

/** Not wired. Full payment health history. Free tier would be the last 30 days. */
export const hasFullPaymentHealthHistory = (plan: PlanType): boolean => {
  return plan === 'pro' || plan === 'trial'
}

/** Not wired. Multi-currency support, Pro/Trial only. */
export const hasMultiCurrency = (plan: PlanType): boolean => {
  return plan === 'pro' || plan === 'trial'
}

/** Not wired. Maximum number of active milestones for the plan. */
export const getMaxMilestones = (plan: PlanType): number | null => {
  if (plan === 'pro' || plan === 'trial') return null // unlimited
  return 3
}
