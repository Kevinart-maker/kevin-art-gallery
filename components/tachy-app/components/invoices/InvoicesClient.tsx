'use client'

import { isOverdue } from '@tachy/lib/data/dueDate'
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from '@tachy/shims/navigation'
import Image from 'next/image'
import Link from '@tachy/shims/link'
import styles from '@tachy/app/(dashboard)/invoices/invoices.module.css'
import InvoicesStats from './InvoicesStats'
import FilterBar from '../ui/FilterBar'
import InvoicesList from './InvoicesList'
import InvoicePreview from './InvoicePreview'
import Button from '../ui/Button/Button'
import InvoicesPreviewFilter from './InvoicesPreviewFilter'
import { BiSolidAddToQueue } from "react-icons/bi";
import CurrencySwitch from '../ui/CurrencySwitch'


interface InvoicesClientProps {
  initialInvoices: any[]
  stats: any
}

export default function InvoicesClient({ initialInvoices, stats }: InvoicesClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [selectedId, setSelectedId] = useState<string | null>(initialInvoices[0]?.id || null)
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'pending')
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '')

  useEffect(() => {
    const search = searchParams.get('search')
    const tab = searchParams.get('tab')
    if (search !== null) setSearchQuery(search)
    if (tab !== null) setActiveTab(tab)
  }, [searchParams])

  const filteredInvoices = initialInvoices.filter(inv => {
    const matchesSearch = 
      inv.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inv.invoice_number?.toLowerCase().includes(searchQuery.toLowerCase())

    if (!matchesSearch) return false

    const allMilestonesPaid = inv.milestones?.length > 0 && 
      inv.milestones.every((m: any) => m.status === 'paid')
    
    const effectiveStatus = (inv.status === 'paid' || allMilestonesPaid) ? 'paid' : 'pending'

    if (activeTab === 'all') return true
    const overdue = effectiveStatus === 'pending' && isOverdue({ ...inv, status: 'pending' })
    if (activeTab === 'overdue') return overdue
    // Pending and overdue never overlap, so their counts add up.
    if (activeTab === 'pending') return effectiveStatus === 'pending' && !overdue
    return effectiveStatus === activeTab
  })

  // Ensure the selected invoice is actually in the filtered list
  const selectedInvoice = filteredInvoices.find(inv => inv.id === selectedId) || filteredInvoices[0]

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className="flex flex-col gap-1">
          <h1 className={styles.title}>Invoices</h1>
        </div>
        <div className="flex items-center gap-3">
        <CurrencySwitch options={stats.currencyOptions ?? []} value={stats.currency} />
        <Link href="/invoices/create">
          <Button onMouseEnter={() => router.prefetch('/invoices/create')}>
            Create smart invoice
            <BiSolidAddToQueue />
          </Button>
        </Link>
        </div>
      </header>

      <InvoicesStats stats={stats} />
      
      <FilterBar 
        title="Active filters"
        badgeCount={activeTab !== 'all' ? 1 : 0}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchPlaceholder="Search customer or ID"
        hasFilters={true}
        activeFilter={activeTab}
        onFilterChange={setActiveTab}
        filterOptions={['all', 'draft', 'paid', 'pending', 'overdue']}
      />

      <div className={styles.mainContent}>
        <InvoicesList 
          invoices={filteredInvoices} 
          counts={stats.count} 
          selectedId={selectedId}
          onSelect={setSelectedId}
          activeTab={activeTab}
        />
        <div className='hidden lg:flex w-full flex-col gap-2'>
          <InvoicesPreviewFilter activeTab={activeTab} setActiveTab={setActiveTab} counts={stats.count} />
          <InvoicePreview invoice={selectedInvoice} />
        </div>
      </div>
    </div>
  )
}
