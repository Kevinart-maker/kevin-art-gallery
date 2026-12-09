// lib/plan.ts
// Plan resolution logic for the Reverse Trial Hybrid pricing model.
// 14 days full Pro access on signup, then drops to Free unless subscribed via Stripe.

export type PlanType = 'trial' | 'free' | 'pro'

export type ProfilePlanFields = {
  plan?: string | null
  trial_started_at?: string | null
  trial_ends_at?: string | null
  stripe_subscription_id?: string | null
  stripe_customer_id?: string | null
}

/**
 * Resolves the effective user plan based on profile state.
 * Priority: active Stripe subscription > within trial window > free
 */
export const getUserPlan = (
  profile: ProfilePlanFields | null | undefined,
  referenceDate: Date = new Date()
): PlanType => {
  if (!profile) return 'free'

  // Active paid subscription → Pro
  if (profile.stripe_subscription_id) return 'pro'

  // Within 14-day trial window → Trial (full Pro access)
  if (profile.trial_ends_at) {
    const trialEnd = new Date(profile.trial_ends_at)
    if (referenceDate < trialEnd) return 'trial'
  }

  // Default: free tier
  return 'free'
}

/**
 * Returns human-readable plan label.
 */
export const getPlanLabel = (plan: PlanType): string => {
  switch (plan) {
    case 'trial': return 'Pro Trial'
    case 'pro': return 'Pro'
    case 'free': return 'Free'
  }
}

/**
 * Calculates days remaining in trial.
 * Returns 0 if no trial or trial has expired.
 */
export const getTrialDaysRemaining = (
  profile: ProfilePlanFields | null | undefined,
  referenceDate: Date = new Date()
): number => {
  if (!profile?.trial_ends_at) return 0
  const trialEnd = new Date(profile.trial_ends_at)
  if (referenceDate >= trialEnd) return 0
  return Math.ceil((trialEnd.getTime() - referenceDate.getTime()) / (1000 * 60 * 60 * 24))
}
