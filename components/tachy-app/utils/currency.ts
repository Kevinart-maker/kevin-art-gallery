export const CURRENCIES = [
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'NGN', symbol: '₦', name: 'Nigerian Naira' },
]

export type CurrencyProfile = {
  currency?: string | null
  preferred_gateway?: string | null
}

export type CheckoutGateway = 'stripe' | 'paystack'

/**
 * The account's home currency: the default for new invoices and the first
 * view on the dashboard. Older Paystack accounts never stored a currency
 * of their own, so they fall back to naira.
 */
export function getEffectiveCurrency(profile?: CurrencyProfile | null): string {
  if (!profile) return 'GBP'
  if (profile.currency) return profile.currency.toUpperCase()
  return profile.preferred_gateway === 'paystack' ? 'NGN' : 'GBP'
}

export function normalizeCurrency(code?: string | null): string {
  return (code || 'GBP').toUpperCase()
}

/**
 * The single rule for which checkout charges an invoice: naira goes through
 * Paystack, everything else through Stripe. Tachy never converts between
 * currencies, so the invoice's own currency is always what gets charged.
 */
export function gatewayForCurrency(currency?: string | null): CheckoutGateway {
  return normalizeCurrency(currency) === 'NGN' ? 'paystack' : 'stripe'
}

/** Currencies each checkout can charge. */
export function currenciesForGateway(gateway: CheckoutGateway): string[] {
  return gateway === 'paystack' ? ['NGN'] : ['GBP', 'USD', 'EUR']
}

export function formatCurrency(amount: number, currencyCode: string = 'GBP') {
  const code = currencyCode.toUpperCase()
  const locale =
    code === 'NGN' ? 'en-NG' : code === 'USD' ? 'en-US' : 'en-GB'
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

/** Symbol + amount with two decimals, e.g. ₦250,000.00. */
export function formatMoney(amount: number, currencyCode?: string | null) {
  return `${getCurrencySymbol(normalizeCurrency(currencyCode))}${(Number(amount) || 0).toLocaleString('en-GB', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export function getCurrencySymbol(currencyCode: string = 'GBP') {
  const currency = CURRENCIES.find(c => c.code.toUpperCase() === currencyCode.toUpperCase())
  return currency ? currency.symbol : currencyCode.toUpperCase() + ' '
}

/**
 * Which currency the dashboard shows. Totals are never mixed or converted:
 * each currency is its own view. `requested` comes from the switch.
 */
export function pickViewCurrency(
  inUse: string[],
  home: string,
  requested?: string | null
): string {
  const want = requested ? requested.toUpperCase() : null
  if (want && inUse.includes(want)) return want
  if (inUse.includes(home)) return home
  return inUse[0] || home
}

/** Distinct currencies across a set of invoices, home currency first. */
export function currenciesInUse(
  invoices: { currency?: string | null }[],
  home: string
): string[] {
  const set = new Set(invoices.map(i => normalizeCurrency(i.currency)))
  return [...set].sort((a, b) => (a === home ? -1 : b === home ? 1 : a.localeCompare(b)))
}

export const VIEW_CURRENCY_COOKIE = 'tachy-view-currency'
