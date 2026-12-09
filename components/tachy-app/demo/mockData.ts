/*
 * Sample data for the Tachy demo. Fictional clients and amounts, there only so
 * the real components have something to show. Dates are relative to today so
 * "overdue" and "due soon" always read correctly.
 */
const DAY = 24 * 60 * 60 * 1000
const iso = (offsetDays: number, hour = 10) => {
  const d = new Date(Date.now() + offsetDays * DAY)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}
const date = (offsetDays: number) => iso(offsetDays).slice(0, 10)

export const demoClients = [
  { id: 'c1', name: 'Amara Okafor', email: 'amara@lagoscreative.co', company: 'Lagos Creative Co', address: '12 Admiralty Way, Lagos', created_at: iso(-120) },
  { id: 'c2', name: 'Tom Fletcher', email: 'tom@fletcherhale.co.uk', company: 'Fletcher & Hale', address: '4 Mill Lane, Bristol', created_at: iso(-90) },
  { id: 'c3', name: 'Priya Shah', email: 'priya@northlight.studio', company: 'Northlight Studio', address: '88 Ancoats St, Manchester', created_at: iso(-70) },
  { id: 'c4', name: 'Daniel Brooks', email: 'dan@brookscoffee.com', company: 'Brooks Coffee', address: '21 Deansgate, Manchester', created_at: iso(-10) },
]

type Ms = { name: string; description: string; total: number; status: 'paid' | 'pending'; paid_at?: string | null }

function invoice(
  id: string, number: string, clientId: string, status: 'paid' | 'pending' | 'draft',
  issued: number, due: number, paidAt: number | null, milestones: Ms[], shortCode: string,
) {
  const c = demoClients.find((x) => x.id === clientId)!
  return {
    id,
    invoice_number: number,
    client_id: clientId,
    customer_name: c.name,
    customer_email: c.email,
    customer_company: c.company,
    customer_address: c.address,
    status,
    currency: 'GBP',
    grand_total: milestones.reduce((s, m) => s + m.total, 0),
    date_issued: date(issued),
    due_date: date(due),
    paid_at: paidAt === null ? null : iso(paidAt, 14),
    payment_terms: null,
    short_code: shortCode,
    created_at: iso(issued),
    link_shared_at: iso(issued),
    milestones: milestones.map((m, i) => ({ id: `${id}-m${i}`, order_index: i, paid_at: null, ...m })),
  }
}

export const demoInvoices = [
  invoice('i1', 'INV-2026-4821', 'c1', 'pending', -6, 18, null, [
    { name: 'Discovery & Strategy', description: 'Workshops, research and a project plan', total: 1500, status: 'paid', paid_at: iso(-5, 9) },
    { name: 'Design & Architecture', description: 'Brand system and key screens', total: 2500, status: 'paid', paid_at: iso(-2, 16) },
    { name: 'Build', description: 'Website build in Next.js', total: 4500, status: 'pending' },
    { name: 'Handoff & Support', description: 'Launch, docs and two weeks of fixes', total: 1000, status: 'pending' },
  ], 'k3vn'),
  invoice('i2', 'INV-2026-4790', 'c2', 'pending', -14, 9, null, [
    { name: 'Landing page design', description: 'Two rounds of revisions', total: 1200, status: 'pending' },
    { name: 'Framer build', description: 'Responsive build and CMS setup', total: 1400, status: 'pending' },
  ], 'p8qa'),
  invoice('i3', 'INV-2026-4712', 'c3', 'pending', -41, -11, null, [
    { name: 'Packaging design', description: 'Three SKUs, print-ready files', total: 1800, status: 'pending' },
  ], 'x2mt'),
  invoice('i4', 'INV-2026-4655', 'c1', 'paid', -48, -24, -46, [
    { name: 'Pitch deck', description: '14 slides, speaker notes', total: 950, status: 'paid', paid_at: iso(-46, 11) },
  ], 'a7dd'),
  invoice('i5', 'INV-2026-4610', 'c2', 'paid', -63, -39, -49, [
    { name: 'Brand refresh', description: 'Logo, colour and type', total: 2200, status: 'paid', paid_at: iso(-49, 15) },
    { name: 'Guidelines', description: '24-page brand book', total: 800, status: 'paid', paid_at: iso(-49, 15) },
  ], 'm4ty'),
  invoice('i6', 'INV-2026-4544', 'c3', 'paid', -88, -64, -45, [
    { name: 'Illustration set', description: '12 spot illustrations', total: 1600, status: 'paid', paid_at: iso(-45, 10) },
  ], 'r9wk'),
  invoice('i7', 'INV-2026-4501', 'c1', 'paid', -101, -77, -100, [
    { name: 'Social templates', description: 'Instagram and LinkedIn kit', total: 640, status: 'paid', paid_at: iso(-100, 13) },
  ], 'h1zs'),
  invoice('i8', 'INV-2026-4877', 'c4', 'draft', 0, 30, null, [
    { name: 'Menu design', description: 'Print and digital menus', total: 480, status: 'pending' },
  ], 'd5qe'),
]

export const demoNotifications = [
  { id: 'n1', message: 'Amara Okafor viewed invoice INV-2026-4821', is_read: false, created_at: iso(0, new Date().getHours()) },
  { id: 'n2', message: 'Amara Okafor paid Design & Architecture (£2,500.00)', is_read: false, created_at: iso(-2, 16) },
  { id: 'n3', message: 'Reminder sent to Priya Shah for INV-2026-4712', is_read: true, created_at: iso(-4, 9) },
  { id: 'n4', message: 'Tom Fletcher viewed invoice INV-2026-4790', is_read: true, created_at: iso(-6, 18) },
]

const invoiceViews = [
  { invoice_id: 'i1', viewed_at: iso(0, 9) },
  { invoice_id: 'i1', viewed_at: iso(-1, 20) },
  { invoice_id: 'i1', viewed_at: iso(-5, 8) },
  { invoice_id: 'i2', viewed_at: iso(-6, 18) },
  { invoice_id: 'i3', viewed_at: iso(-30, 12) },
]

/** What the fake Supabase client reads from, by table name. */
export const demoTables: Record<string, unknown[]> = {
  notifications: demoNotifications,
  invoice_views: invoiceViews,
  invoices: demoInvoices,
  clients: demoClients,
}
