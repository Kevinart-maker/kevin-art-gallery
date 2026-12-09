'use client'

/*
 * Tachy's dashboard shell (sidebar + main panel) running on sample data.
 * The page components below mirror the server pages in the Tachy repo:
 * app/(dashboard)/{dashboard,invoices,clients}/page.tsx.
 */
import { useMemo, useState } from 'react'
import layoutStyles from '@tachy/app/(dashboard)/layout.module.css'
import dashStyles from '@tachy/app/(dashboard)/dashboard/dashboard.module.css'
import Sidebar from '@tachy/components/layout/Sidebar/Sidebar'
import DashboardStats from '@tachy/components/dashboard/DashboardStats'
import WhatsNewCard from '@tachy/components/dashboard/WhatsNewCard'
import InvoicesClient from '@tachy/components/invoices/InvoicesClient'
import ClientsClient from '@tachy/components/clients/ClientsClient'
import { isOverdue } from '@tachy/lib/data/dueDate'
import { enrichClients } from '@tachy/lib/data/clients'
import { DemoRouterContext, DEMO_PAGES } from '@tachy/shims/navigation'
import { demoClients, demoInvoices } from './mockData'

const CURRENCY = 'GBP'

function speed() {
  const paid = demoInvoices.filter((i) => i.status === 'paid' && i.paid_at && i.date_issued)
  const diffs = paid.map((i) => Math.max(0, new Date(i.paid_at as string).getTime() - new Date(i.date_issued).getTime()))
  const avg = (diffs.reduce((a, b) => a + b, 0) / diffs.length / (1000 * 60 * 60 * 24)).toFixed(0)
  const minMins = Math.min(...diffs) / (1000 * 60)
  const fastest = minMins < 60 ? minMins.toFixed(0) : (minMins / 60).toFixed(0) + ' hrs'
  return { avg, fastest }
}

function DashboardPage() {
  const now = new Date()
  const sum = (rows: typeof demoInvoices) => rows.reduce((s, i) => s + i.grand_total, 0)
  const { avg, fastest } = speed()
  const monthlyData = Array.from({ length: 4 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - (3 - i))
    return {
      label: d.toLocaleString('default', { month: 'short' }),
      amount: sum(demoInvoices.filter((inv) => {
        const x = new Date(inv.date_issued)
        return x.getMonth() === d.getMonth() && x.getFullYear() === d.getFullYear()
      })),
    }
  })
  return (
    <div className={dashStyles.container}>
      <header className={dashStyles.header}>
        <h1 className={dashStyles.title}>Overview</h1>
      </header>
      <DashboardStats
        totalReceived={sum(demoInvoices.filter((i) => i.status === 'paid'))}
        dueNextMonth={sum(demoInvoices.filter((i) => i.status === 'pending' && !isOverdue(i, now)))}
        avgTimePaid={avg}
        fastestTimePaid={fastest}
        monthlyData={monthlyData}
        currency={CURRENCY}
      />
      <WhatsNewCard />
      <div className="md:hidden h-[120px] w-full shrink-0" />
    </div>
  )
}

function InvoicesPage() {
  const now = new Date()
  const sum = (rows: typeof demoInvoices) => rows.reduce((s, i) => s + i.grand_total, 0)
  const { avg, fastest } = speed()
  const d = demoInvoices
  const stats = {
    completed: sum(d.filter((i) => i.status === 'paid')),
    dueNextMonth: sum(d.filter((i) => i.status === 'pending' && !isOverdue(i, now))),
    overdue: sum(d.filter((i) => isOverdue(i, now))),
    drafts: sum(d.filter((i) => i.status === 'draft')),
    count: {
      all: d.length,
      paid: d.filter((i) => i.status === 'paid').length,
      pending: d.filter((i) => i.status === 'pending' && !isOverdue(i, now)).length,
      overdue: d.filter((i) => isOverdue(i, now)).length,
      draft: d.filter((i) => i.status === 'draft').length,
    },
    currency: CURRENCY,
    currencyOptions: [CURRENCY],
    avgTimePaid: avg,
    fastestTimePaid: fastest + (fastest.includes(' ') ? '' : ' mins'),
    monthlyData: [],
  }
  return <InvoicesClient initialInvoices={demoInvoices} stats={stats} />
}

function ClientsPage() {
  const clients = useMemo(() => enrichClients(demoClients, demoInvoices, CURRENCY), [])
  return <ClientsClient initialClients={clients} currency={CURRENCY} currencyOptions={[CURRENCY]} />
}

export default function DemoApp({ initialPath = '/dashboard' }: { initialPath?: string }) {
  const [path, setPath] = useState(initialPath)
  const navigate = (href: string) => {
    const base = href.split('?')[0]
    // Only the three dashboard pages exist in the demo. Anything else stays put.
    if ((DEMO_PAGES as readonly string[]).includes(base)) setPath(href)
  }
  const page = path.split('?')[0]

  return (
    <DemoRouterContext.Provider value={{ path, navigate }}>
      <div className={layoutStyles.layout}>
        <Sidebar />
        <main className={layoutStyles.main}>
          {page === '/dashboard' && <DashboardPage />}
          {page === '/invoices' && <InvoicesPage key={path} />}
          {page === '/clients' && <ClientsPage />}
        </main>
      </div>
    </DemoRouterContext.Provider>
  )
}
