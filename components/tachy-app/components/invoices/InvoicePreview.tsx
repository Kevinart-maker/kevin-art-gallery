'use client'

import Image from 'next/image'
import Link from '@tachy/shims/link'
import styles from '@tachy/app/(dashboard)/invoices/invoices.module.css'
import { getCurrencySymbol } from '@tachy/utils/currency'
import { createClient } from '@tachy/utils/supabase/client'
import { useEffect, useState, useRef } from 'react'
import { isToday, isYesterday, format } from 'date-fns'
import AnimatedSubmitButton from '../ui/AnimatedSubmitButton/AnimatedSubmitButton'

interface InvoicePreviewProps {
  invoice: any
}

export default function InvoicePreview({ invoice }: InvoicePreviewProps) {
  const [views, setViews] = useState<{ viewed_at: string }[]>([])
  const [showActivityLog, setShowActivityLog] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    if (!invoice?.id) return

    const fetchViews = async () => {
      const { data } = await supabase
        .from('invoice_views')
        .select('viewed_at')
        .eq('invoice_id', invoice.id)
        .order('viewed_at', { ascending: false })
      if (data) setViews(data)
    }
    
    fetchViews()

    const channel = supabase.channel(`invoice-views-${invoice.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'invoice_views', filter: `invoice_id=eq.${invoice.id}` }, (payload) => {
        setViews(prev => [payload.new as any, ...prev])
      })
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [invoice?.id])

  // Handle clicking outside the activity log dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowActivityLog(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const formatViewDate = (dateString: string) => {
    const d = new Date(dateString)
    const time = format(d, 'h:mm a')
    if (isToday(d)) return `Today at ${time}`
    if (isYesterday(d)) return `Yesterday at ${time}`
    return format(d, 'MMM d, yyyy h:mm a')
  }

  if (!invoice) return <div className={styles.previewEmpty}>Select an invoice to preview</div>

  // Each invoice is shown in its own currency. Tachy never converts.
  const invoiceCurrency = (invoice.currency || 'GBP').toUpperCase()
  const userCurrency = invoiceCurrency

  const convertedGrandTotal = Number(invoice.grand_total) || 0
  const isInvoicePaid = invoice.status === 'paid'
  
  const paidAmountRaw = isInvoicePaid 
    ? invoice.grand_total 
    : (invoice.milestones?.filter((m: any) => m.status === 'paid').reduce((acc: number, m: any) => acc + (m.total || 0), 0) || 0)
  
  const convertedPaidAmount = paidAmountRaw
  const pendingAmount = Math.max(0, convertedGrandTotal - convertedPaidAmount)

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  return (
    <div className='border border-black/10 rounded-[30px] overflow-hidden'>
      <div className={styles.previewContainer}>
        <div className={styles.previewHeader}>
          <div className={styles.previewTitleRow}>
            <div>
              <span className={styles.previewLabel}>Invoice preview</span>
              <div className={styles.previewNumRow}>
                <h2 className={styles.previewNum}>{invoice.invoice_number}</h2>
                <span className={`${styles.previewBadge} capitalize hidden md:block`}>{invoice.status}</span>
              </div>
            </div>
            <div className={styles.customerCard}>
              <div className={styles.customerLabel}>Customer</div>
              <div className={styles.customerInfo}>
                <div className={styles.customerAvatar}>
                  <Image src="/icons/user.svg" alt="" width={16} height={16}/>
                </div>
                <div>
                  <span className={styles.customerName}>{invoice.customer_name}</span>
                  <div className="relative" ref={dropdownRef}>
                    <button 
                      onClick={() => setShowActivityLog(!showActivityLog)}
                      className="text-[12px] text-[#888] font-instrument-sans cursor-pointer hover:text-black flex items-center gap-1 transition-colors"
                    >
                      {views.length > 0 ? (
                        <>Viewed {views.length} time{views.length === 1 ? '' : 's'} <Image src="/icons/dropdown.svg" alt="" width={10} height={10} style={{ opacity: 0.5 }} /></>
                      ) : (
                        'Not viewed yet'
                      )}
                    </button>

                    {showActivityLog && views.length > 0 && (
                      <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-black/10 rounded-xl shadow-lg z-10 py-2 max-h-48 overflow-y-auto">
                        <div className="px-3 pb-2 mb-2 border-b border-black/5 text-[11px] font-semibold text-[#888] uppercase tracking-wider">
                          Activity Log
                        </div>
                        {views.map((v, idx) => (
                          <div key={idx} className="px-3 py-1.5 text-[13px] text-black font-instrument-sans flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-green-500 shrink-0" />
                            {formatViewDate(v.viewed_at)}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
  
        <div>
            <div className={styles.milestonesGrid}>
              {[...(invoice.milestones || [])].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)).map((m: any, i: number) => (
              <div className='border border-black/10 rounded-[15px] overflow-hidden w-full' key={i}>
                <div className={styles.milestoneCard}>
                   <div className="flex flex-col gap-1">
                     <div className={styles.milestoneTitle}>{m.name}</div>
                     {m.description && m.description !== m.name && (
                       <div className={styles.milestoneSub} style={{ marginBottom: 0 }}>{m.description}</div>
                     )}
                     <div className={styles.milestoneSub}>
                       {m.status === 'paid' || isInvoicePaid ? `Paid ${new Date(m.paid_at || invoice.paid_at || Date.now()).toLocaleDateString()}` : 'Outstanding'}
                     </div>
                   </div>
                   <div className="flex items-center gap-6">
                     <div className={styles.milestoneAmountWrapper}>
                       <span className={styles.milestoneCurrency}>{getCurrencySymbol(userCurrency)}</span>
                       <span className={styles.milestoneAmount}>{formatCurrency(m.total)}</span>
                     </div>
                     <div className={`${styles.milestoneStatus} ${m.status === 'paid' || isInvoicePaid ? styles.statusPaid : ''}`}>
                       {m.status === 'paid' || isInvoicePaid ? 'Paid' : (i === 0 || invoice.milestones[i-1]?.status === 'paid' ? 'Pending' : 'Locked')}
                     </div>
                   </div>
                </div>
              </div>
            ))}
          </div>
        </div>
  
        <div className='overflow-hidden border border-black/10 rounded-[37px]'>
          <div className={styles.previewFooter}>
            <div className={styles.footerStats}>
              <div className={styles.footerStatItem}>
                <span className={styles.footerStatLabel}>Pending payment</span>
                <span className={styles.footerStatAmount}><span className={styles.milestoneCurrency}>{getCurrencySymbol(userCurrency)}</span>{formatCurrency(pendingAmount)}</span>
              </div>
              <div className="h-full w-px bg-black/10 mx-4" />
              <div className={styles.footerStatItem}>
                <span className={styles.footerStatLabel}>Total payment</span>
                <span className={styles.footerStatAmount}><span className={styles.milestoneCurrency}>{getCurrencySymbol(userCurrency)}</span>{formatCurrency(convertedGrandTotal)}</span>
              </div>
            </div>
            
            <Link href={`/invoices/${invoice.id}`} className='hidden md:block'>
              <AnimatedSubmitButton 
                idleText={
                  <>
                    View Invoice
                    <Image src="/icons/goto.svg" alt="" width={12} height={12} />
                  </>
                }
              />
            </Link>
          </div>
        </div>

        {/* Mobile only button outside the box */}
        <Link href={`/invoices/${invoice.id}`} className='md:hidden w-full mt-4'>
          <AnimatedSubmitButton 
            className='w-full justify-center py-4'
            idleText={
              <>
                View Invoice
                <Image src="/icons/goto.svg" alt="" width={12} height={12} />
              </>
            }
          />
        </Link>
      </div>
    </div>
  )
}
