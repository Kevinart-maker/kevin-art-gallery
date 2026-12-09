// lib/data/clients.ts
// Client enrichment (LTV, payment speed, health status) shared by the dashboard
// server actions and the MCP server. Both surfaces must agree on these numbers,
// so the maths lives here and nowhere else.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SupabaseClient = any
import { daysPastDue, isOverdue, type InvoiceRow } from './invoices'

/**
 * A row from `clients`. The text fields are typed as non-nullable because
 * every write path through the app sets them, which is also how the dashboard
 * components consume them — the MCP shaping layer still guards against null
 * in case older rows predate that.
 */
export type ClientRow = {
  id: string
  user_id?: string
  name: string
  email: string
  company: string
  address: string
  rating?: number
  created_at?: string
  [key: string]: unknown
}

/** The invoice columns client enrichment depends on. */
export type ClientInvoiceRow = {
  id?: string
  client_id?: string | null
  status?: string | null
  grand_total?: number | string | null
  date_issued?: string | null
  paid_at?: string | null
  currency?: string | null
}

export type ClientHealth = {
  totalPaid: number
  totalPending: number
  invoiceCount: number
  avgDaysToPay: number | null
  healthStatus: string
  healthColor: string
}

export type EnrichedClient = ClientRow & ClientHealth

export const CLIENT_INVOICE_COLUMNS =
  'id, client_id, status, grand_total, date_issued, paid_at, currency'

const sameCurrency = (inv: ClientInvoiceRow, currency?: string) =>
  !currency || (inv.currency || 'GBP').toUpperCase() === currency

/**
 * Derives payment health for one client from its own invoices.
 * Only invoices that are both issued and paid contribute to the speed average —
 * an invoice paid before it was issued is dirty data and is skipped rather than
 * counted as zero, which would otherwise flatter a slow payer.
 */
export function deriveClientHealth(invoices: ClientInvoiceRow[], currency?: string): ClientHealth {
  let totalPaid = 0
  let totalPending = 0
  const timeDiffs: number[] = []

  invoices.forEach((inv) => {
    // Money only counts in the chosen currency (Tachy never converts);
    // payment speed counts every invoice.
    const counts = sameCurrency(inv, currency)
    if (inv.status === 'paid') {
      if (counts) totalPaid += Number(inv.grand_total) || 0
      if (inv.date_issued && inv.paid_at) {
        const issued = new Date(inv.date_issued).getTime()
        const paid = new Date(inv.paid_at).getTime()
        if (paid > issued) {
          timeDiffs.push(paid - issued)
        }
      }
    } else if (counts) {
      totalPending += Number(inv.grand_total) || 0
    }
  })

  const avgTimePaidMs =
    timeDiffs.length > 0 ? timeDiffs.reduce((a, b) => a + b, 0) / timeDiffs.length : null
  const avgDaysToPay =
    avgTimePaidMs !== null ? Math.round(avgTimePaidMs / (1000 * 60 * 60 * 24)) : null

  let healthStatus = 'Neutral'
  let healthColor = 'gray'
  if (avgDaysToPay !== null) {
    if (avgDaysToPay <= 7) { healthStatus = 'Excellent Payer'; healthColor = 'green' }
    else if (avgDaysToPay <= 30) { healthStatus = 'Average Payer'; healthColor = 'yellow' }
    else { healthStatus = 'Slow Payer'; healthColor = 'red' }
  } else if (invoices.length > 0 && totalPending > 0) {
    healthStatus = 'Pending Payment'
    healthColor = 'yellow'
  } else if (invoices.length === 0) {
    healthStatus = 'New Client'
    healthColor = 'blue'
  }

  return {
    totalPaid,
    totalPending,
    invoiceCount: invoices.length,
    avgDaysToPay,
    healthStatus,
    healthColor,
  }
}

/** How late a client is *right now*, as opposed to how fast they paid historically. */
export type ClientLateness = {
  overdueInvoiceCount: number
  /** Worst days-past-due among their unpaid invoices; null when none are late. */
  maxDaysPastDue: number | null
}

/**
 * Measures a client's current lateness.
 *
 * This is deliberately separate from `deriveClientHealth`: health averages the
 * invoices a client has *already paid*, which says nothing about a client who
 * has never paid at all. Someone sitting on a 48-day-overdue invoice has no
 * payment average to be slow about, so ranking on health alone buries exactly
 * the clients a freelancer needs to chase.
 */
export function deriveClientLateness(
  invoices: InvoiceRow[],
  now: Date = new Date()
): ClientLateness {
  const overdue = invoices.filter((inv) => isOverdue(inv, now))
  const pastDueDays = overdue
    .map((inv) => daysPastDue(inv, now))
    .filter((days): days is number => days !== null)

  return {
    overdueInvoiceCount: overdue.length,
    maxDaysPastDue:
      pastDueDays.length > 0 ? Math.max(...pastDueDays) : overdue.length > 0 ? 0 : null,
  }
}

/** Attaches payment health to every client, grouping the invoice list by client_id. */
export function enrichClients(
  clients: ClientRow[],
  invoices: ClientInvoiceRow[] | null | undefined,
  currency?: string
): EnrichedClient[] {
  return clients.map((client) => ({
    ...client,
    ...deriveClientHealth(
      (invoices || []).filter((inv) => inv.client_id === client.id),
      currency
    ),
  }))
}

/**
 * Fetches a user's clients with payment health attached.
 * Takes an explicit `userId` so it works for both a cookie session (dashboard)
 * and an API-key identity (MCP) — the caller owns authentication, this owns
 * the query scoping.
 */
export async function fetchEnrichedClients(
  supabase: SupabaseClient,
  userId: string,
  options: { currency?: string } = {}
): Promise<EnrichedClient[]> {
  const { data: clients, error: clientsError } = await supabase
    .from('clients')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (clientsError) {
    console.error('Error fetching clients:', clientsError)
    return []
  }

  const { data: invoices, error: invError } = await supabase
    .from('invoices')
    .select(CLIENT_INVOICE_COLUMNS)
    .eq('user_id', userId)

  if (invError) {
    console.error('Error fetching invoices for client stats:', invError)
  }

  const rows = (invoices || []) as ClientInvoiceRow[]
  return enrichClients((clients || []) as ClientRow[], rows, options.currency)
}
