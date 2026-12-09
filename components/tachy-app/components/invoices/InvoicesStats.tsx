import Image from 'next/image'
import styles from '@tachy/app/(dashboard)/invoices/invoices.module.css'
import { formatCurrency, getCurrencySymbol } from '@tachy/utils/currency'

interface InvoicesStatsProps {
  stats: {
    completed: number
    dueNextMonth: number
    overdue: number
    drafts: number
    avgTimePaid: string
    fastestTimePaid: string
    currency: string
    monthlyData: { label: string; amount: number }[]
  }
}

export default function InvoicesStats({ stats }: InvoicesStatsProps) {
  const formatValue = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  const maxAmount = Math.max(...stats.monthlyData.map(d => d.amount), 1)

  return (
    <div className={styles.statsContainer}>
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.currencySymbol}>{getCurrencySymbol(stats.currency)}</span>
            <span className={styles.statAmount}>{formatValue(stats.completed)}</span>
          </div>
          <p className={styles.statLabel}>Completed Payments</p>
        </div>
        
        <div className={styles.statDivider} />

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.currencySymbol}>{getCurrencySymbol(stats.currency)}</span>
            <span className={styles.statAmount}>{formatValue(stats.dueNextMonth)}</span>
          </div>
          <p className={styles.statLabel}>Due Within Next Month</p>
        </div>

        <div className={styles.statDivider} />

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.currencySymbol}>{getCurrencySymbol(stats.currency)}</span>
            <span className={styles.statAmount}>{formatValue(stats.overdue)}</span>
          </div>
          <p className={styles.statLabel}>Overdue Payments</p>
        </div>

        <div className={styles.statDivider} />

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.currencySymbol}>{getCurrencySymbol(stats.currency)}</span>
            <span className={styles.statAmount}>{formatValue(stats.drafts)}</span>
          </div>
          <p className={styles.statLabel}>In Your Drafts</p>
        </div>
      </div>

      <div className={styles.progressRow}>
        {stats.monthlyData.map((d, i) => (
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

      <p className={styles.statsFooter}>
        {stats.avgTimePaid === '--' 
          ? "You haven't received any payments yet." 
          : `Your fastest payout is in ${stats.fastestTimePaid} and your average payout takes ${stats.avgTimePaid} days`}
      </p>
    </div>
  )
}
