// lib/data/invoices.ts
// Invoice fetching, the overdue rule, and filtering — shared by the dashboard
// server actions and the MCP server so both report the same numbers.

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SupabaseClient = any

export type InvoiceStatus = 'paid' | 'pending' | 'draft'

export type InvoiceRow = {
  id?: string
  status?: string | null
  grand_total?: number | string | null
  date_issued?: string | null
  due_date?: string | null
  paid_at?: string | null
  payment_terms?: string | null
  currency?: string | null
  [key: string]: unknown
}

// The overdue rule lives in ./dueDate so client components can share it.
export { isOverdue, daysPastDue, effectiveDueDate, isMilestoneOverdue } from './dueDate'
import { isOverdue } from './dueDate'

export type InvoiceFilter = 'all' | 'paid' | 'pending' | 'overdue' | 'draft'

/**
 * Narrows invoices by status. `pending` excludes anything already overdue so
 * the two buckets never double-count the same invoice.
 */
export function filterInvoices(
  invoices: InvoiceRow[],
  filter: InvoiceFilter = 'all',
  now: Date = new Date()
): InvoiceRow[] {
  switch (filter) {
    case 'paid':
      return invoices.filter((i) => i.status === 'paid')
    case 'draft':
      return invoices.filter((i) => i.status === 'draft')
    case 'overdue':
      return invoices.filter((i) => isOverdue(i, now))
    case 'pending':
      return invoices.filter((i) => i.status === 'pending' && !isOverdue(i, now))
    case 'all':
    default:
      return invoices
  }
}

/**
 * Fetches a user's invoices with their milestones, newest first.
 * Falls back to an explicit column list if the database predates the wider
 * invoice schema (Postgres 42703 = undefined_column).
 */
export async function fetchInvoicesForUser(
  supabase: SupabaseClient,
  userId: string
): Promise<InvoiceRow[]> {
  const { data, error } = await supabase
    .from('invoices')
    .select('*, milestones:invoice_milestones(*)')
    .order('order_index', { foreignTable: 'invoice_milestones', ascending: true })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error && error.code === '42703') {
    const { data: retryData } = await supabase
      .from('invoices')
      .select('id, customer_name, invoice_number, date_issued, status, grand_total, milestones:invoice_milestones(*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    return (retryData || []) as InvoiceRow[]
  }

  return (data || []) as InvoiceRow[]
}
