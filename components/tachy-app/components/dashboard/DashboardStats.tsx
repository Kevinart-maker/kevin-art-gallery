import Image from 'next/image'
import Link from '@tachy/shims/link'
import styles from '@tachy/app/(dashboard)/dashboard/dashboard.module.css'
import { formatCurrency, getCurrencySymbol } from '@tachy/utils/currency'

interface DashboardStatsProps {
  totalReceived: number
  dueNextMonth: number
  avgTimePaid: string
  fastestTimePaid: string
  monthlyData: { label: string; amount: number }[]
  currency: string
}

export default function DashboardStats({
  totalReceived,
  dueNextMonth,
  avgTimePaid,
  fastestTimePaid,
  monthlyData,
  currency
}: DashboardStatsProps) {
  const formatValue = (amount: number) => {
    // We only want the number part for the main display, symbol is separate
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  const maxAmount = Math.max(...monthlyData.map(d => d.amount), 1)

  return (
    <div className={styles.statsGrid}>
      <div className={styles.mainCard}>
        <div className={styles.cardInfo}>
          <div className={styles.amountWrapper}>
            <span className={styles.currency}>{getCurrencySymbol(currency)}</span>
            <span className={styles.amount}>{formatValue(totalReceived)}</span>
          </div>
          <p className={styles.label}>Total received</p>
        </div>
        
        <div className={styles.mainCardBottom}>
          <div className={styles.bars}>
            {monthlyData.slice(-3).map((d, i) => (
              <div 
                key={i} 
                className={i === 1 ? styles.barDark : styles.barLight} 
                style={{ height: `${Math.max(10, (d.amount / maxAmount) * 100)}%` }}
              ></div>
            ))}
          </div>
          <Link href="/invoices/create" className='z-100'>
            <button className={styles.newInvoiceBtn}>
               <Image src="/icons/file-plus.svg" alt="" width={14} height={14} style={{ filter: 'invert(1)', opacity: 0.5 }}/>
               <span>New invoice</span>
            </button>
          </Link>
        </div>
      </div>

      <div className={styles.secondaryCard}>
        <div className={styles.statsRow}>
          <div className={styles.statItem}>
            <div className={styles.amountWrapperSmall}>
              <span className={styles.currencyMedium}>{getCurrencySymbol(currency)}</span>
              <span className={styles.amountMedium}>{formatValue(dueNextMonth)}</span>
            </div>
            <p className={styles.label}>Due within next month</p>
          </div>
          <div className="hidden lg:block h-full w-px bg-black/10"/>
          <div className={styles.statItem}>
            <div className={styles.amountWrapperSmall}>
              <span className={styles.amountMedium}>{avgTimePaid}</span>
              <span className={styles.amountSuffix}>{avgTimePaid !== '--' && !avgTimePaid.includes(' ') ? 'days' : ''}</span>
            </div>
            <p className={styles.label}>Average time to get paid</p>
          </div>
          <div className="hidden lg:block h-full w-px bg-black/10"/>
          <div className={styles.statItem}>
            <div className={styles.amountWrapperSmall}>
              <span className={styles.amountMedium}>{fastestTimePaid.split(' ')[0]}</span>
              <span className={styles.amountSuffix}>
                {fastestTimePaid !== '--' ? (fastestTimePaid.includes(' ') ? fastestTimePaid.split(' ')[1] : 'mins') : ''}
              </span>
            </div>
            <p className={styles.label}>Fastest time to get paid</p>
          </div>
        </div>
        
        <div className={styles.progressRow}>
          {monthlyData.map((d, i) => (
            <div key={i} className={styles.progressItem}>
              <span className={styles.progressLabel}>{d.label}</span>
              <div className={styles.progressBar}>
                <div 
                  className={styles.progressFill} 
                  style={{ width: `${Math.max(5, (d.amount / maxAmount) * 100)}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
