'use client'

import Link from '@tachy/shims/link'
import Image from 'next/image'
import { useState, useRef, useEffect } from 'react'
import { useRouter } from '@tachy/shims/navigation'
import styles from '@tachy/app/(dashboard)/invoices/invoices.module.css'
import { getCurrencySymbol } from '@tachy/utils/currency'
import { FiEdit2, FiTrash2 } from 'react-icons/fi'
import { deleteInvoice } from '@tachy/app/(dashboard)/invoices/actions'
import Button from '../ui/Button/Button'
import { effectiveDueDate, isOverdue } from '@tachy/lib/data/dueDate'
import { prepareWithSegments, layoutNextLineRange, materializeLineRange, measureNaturalWidth } from '@chenglou/pretext'

function getDueText(invoice: { due_date?: string | null; date_issued?: string | null; payment_terms?: string | null; status?: string | null }) {
  const status = invoice.status ?? ''
  const dueDateStr = effectiveDueDate(invoice)
  if (!dueDateStr) return 'No due date'
  const due = new Date(dueDateStr)
  const today = new Date()
  today.setHours(0,0,0,0)
  due.setHours(0,0,0,0)
  const diffTime = due.getTime() - today.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  const absDays = Math.abs(diffDays)
  
  if (status.toLowerCase() === 'paid') {
    if (diffDays === 0) return 'Paid today'
    if (diffDays < 0) return `${absDays} day${absDays === 1 ? '' : 's'} ago`
    return 'Paid'
  }
  
  if (isOverdue(invoice)) {
    return `${absDays} day${absDays === 1 ? '' : 's'} overdue`
  }
  if (diffDays < 0) return `Was due ${absDays} day${absDays === 1 ? '' : 's'} ago`
  
  if (diffDays === 0) return 'Due today'
  if (diffDays === 1) return 'In 1 day'
  return `In ${diffDays} days`
}

function TruncatedInvoiceId({ text, maxWidth = 45, font = '500 13px "Instrument Sans", sans-serif' }: { text: string, maxWidth?: number, font?: string }) {
  const [truncated, setTruncated] = useState(text)

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      const prepared = prepareWithSegments(text, font)
      const width = measureNaturalWidth(prepared)
      if (width <= maxWidth) {
        setTruncated(text)
        return
      }
      
      const ellipsis = '..'
      let bestStr = text.substring(0, 1) + ellipsis + text.substring(text.length - 1)
      for (let i = 2; i < text.length; i++) {
        const charsStart = Math.ceil(i / 2)
        const charsEnd = Math.floor(i / 2)
        const candidate = text.substring(0, charsStart) + ellipsis + text.substring(text.length - charsEnd)
        const candPrepared = prepareWithSegments(candidate, font)
        if (measureNaturalWidth(candPrepared) <= maxWidth) {
          bestStr = candidate
        } else {
          break
        }
      }
      setTruncated(bestStr)
    } catch (e) {
      console.error('Pretext error:', e)
    }
  }, [text, maxWidth, font])

  return <span className={styles.rowId} title={text}>{truncated}</span>
}

interface InvoicesListProps {
  invoices: any[]
  counts: {
    all: number
    draft: number
    paid: number
    overdue: number
    pending: number
  }
  onSelect: (id: string) => void
  selectedId: string | null
  activeTab?: string
  currency?: string
}

export default function InvoicesList({ invoices, counts, onSelect, selectedId, activeTab = 'all', currency = 'GBP' }: InvoicesListProps) {
  const router = useRouter()
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [menuPos, setMenuPos] = useState({ top: 0, right: 0 })
  const menuRef = useRef<HTMLDivElement>(null)

  const handleRowClick = (id: string) => {
    if (window.innerWidth < 768) {
      router.push(`/invoices/${id}`)
    } else {
      onSelect(id)
    }
  }

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpenId(null)
      }
    }

    function handleScroll() {
      if (menuOpenId) setMenuOpenId(null)
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('scroll', handleScroll, true)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('scroll', handleScroll, true)
    }
  }, [menuOpenId])

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  const handleToggleMenu = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (menuOpenId === id) {
      setMenuOpenId(null)
    } else {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
      setMenuPos({
        top: rect.bottom,
        right: window.innerWidth - rect.right
      })
      setMenuOpenId(id)
    }
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this invoice?')) {
      try {
        await deleteInvoice(id)
        setMenuOpenId(null)
      } catch (error) {
        alert('Failed to delete invoice')
      }
    }
  }

  return (
    <div className={styles.listContainer}>
      <div className={styles.listHeader}>
        <h3 className='font-medium text-[16px] text-black/60'>
          {activeTab === 'all' ? 'All Invoices' : `${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Invoices`}
        </h3>
      </div>

      <div className={styles.rowsContainer}>
        {invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-6 text-center bg-white/50 rounded-[20px] border border-dashed border-black/10">
            <div className="w-16 h-16 bg-black/5 rounded-full flex items-center justify-center mb-6">
              <Image src="/icons/file-text.svg" alt="" width={24} height={24}/>
            </div>
            <h3 className="font-instrument-serif text-2xl mb-2">No invoices yet</h3>
            <p className="font-instrument-sans text-sm text-black/40 mb-8 max-w-[240px]">
              Start by creating your first smart invoice and get paid instantly.
            </p>
            <Link href="/invoices/create">
              <Button onMouseEnter={() => router.prefetch('/invoices/create')}>Create Invoice</Button>
            </Link>
          </div>
        ) : (
          invoices.map((invoice) => (
            <div 
              key={invoice.id} 
              className={`${styles.invoiceRow} ${selectedId === invoice.id ? styles.invoiceRowSelected : ''}`}
              onClick={() => handleRowClick(invoice.id)}
            >
              <div className='flex items-center gap-2'>
                <div className={styles.rowUser}>
                  <Image src="/icons/user.svg" alt="" width={16} height={16} style={{ filter: 'invert(1)' }}/>
                </div>
                <div className={styles.rowInfo}>
                  <TruncatedInvoiceId text={invoice.invoice_number} />
                  <span className={styles.rowDue}>{getDueText(invoice)}</span>
                </div>
              </div>
              <div className={`${styles.rowBadge} ${styles.statusBadgeDesktop}`}>{invoice.status}</div>
              <div className={`${styles.rowBadge} ${styles.dueBadgeMobile}`}>{getDueText(invoice)}</div>
              <div className='flex items-center gap-1'>
                <span className='text-[8px]'>{getCurrencySymbol(invoice.currency || 'GBP')}</span>
                <span className='font-medium text-[12px]'>{formatCurrency(invoice.grand_total)}</span>
              </div>
              
              <div className={styles.moreMenuWrapper}>
                <div onClick={(e) => handleToggleMenu(e, invoice.id)} className='p-2 cursor-pointer hover:bg-black/5 rounded-full'>
                  <Image src="/icons/more.svg" alt="" width={12} height={12} />
                </div>
                
                {menuOpenId === invoice.id && (
                  <div 
                    ref={menuRef} 
                    onClick={(e) => e.stopPropagation()}
                    style={{ 
                      position: 'fixed', 
                      top: menuPos.top, 
                      right: menuPos.right,
                      zIndex: 20000,
                      pointerEvents: 'auto'
                    }}
                  >
                    <div 
                      className={styles.moreMenu} 
                      style={{ 
                        marginTop: '8px',
                        minWidth: '140px'
                      }}
                    >
                    <Link href={`/invoices/edit/${invoice.id}`} className={styles.menuItem}>
                      <FiEdit2 size={14} />
                      Edit
                    </Link>
                    <button onClick={() => handleDelete(invoice.id)} className={`${styles.menuItem} ${styles.menuItemDelete}`}>
                      <FiTrash2 size={14} />
                      Delete
                    </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
