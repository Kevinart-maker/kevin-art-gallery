import styles from '@tachy/app/(dashboard)/invoices/invoices.module.css'
import { getCurrencySymbol } from '@tachy/utils/currency'
import { ClientData } from '@tachy/app/(dashboard)/clients/actions'

interface ClientsStatsProps {
  clients: (ClientData & { totalPaid: number; totalPending: number; invoiceCount: number; avgDaysToPay: number | null })[]
  currency: string
}

export default function ClientsStats({ clients, currency }: ClientsStatsProps) {
  const formatValue = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount)
  }

  const totalClients = clients.length
  const totalRevenue = clients.reduce((acc, c) => acc + c.totalPaid, 0)
  const totalOutstanding = clients.reduce((acc, c) => acc + c.totalPending, 0)
  
  // Sort clients by revenue for the chart
  const topClients = [...clients].sort((a, b) => b.totalPaid - a.totalPaid).slice(0, 5)
  const maxRevenue = Math.max(...topClients.map(c => c.totalPaid), 1)

  // Find fastest paying client with at least 1 paid invoice
  const validPayers = clients.filter(c => c.avgDaysToPay !== null)
  let fastestPayerText = "No payment history yet."
  if (validPayers.length > 0) {
    const fastest = [...validPayers].sort((a, b) => (a.avgDaysToPay || 0) - (b.avgDaysToPay || 0))[0]
    fastestPayerText = `Your fastest paying client is ${fastest.name} (avg ${fastest.avgDaysToPay} days).`
  }

  let topClientText = ""
  if (topClients.length > 0 && topClients[0].totalPaid > 0) {
    topClientText = `Your most valuable client is ${topClients[0].name}.`
  }

  return (
    <div className={styles.statsContainer}>
      <div className={styles.statsRow}>
        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.statAmount}>{totalClients}</span>
          </div>
          <p className={styles.statLabel}>Total Clients</p>
        </div>
        
        <div className={styles.statDivider} />

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.currencySymbol}>{getCurrencySymbol(currency)}</span>
            <span className={styles.statAmount}>{formatValue(totalRevenue)}</span>
          </div>
          <p className={styles.statLabel}>Total Revenue (LTV)</p>
        </div>

        <div className={styles.statDivider} />

        <div className={styles.statCard}>
          <div className={styles.statHeader}>
            <span className={styles.currencySymbol}>{getCurrencySymbol(currency)}</span>
            <span className={styles.statAmount}>{formatValue(totalOutstanding)}</span>
          </div>
          <p className={styles.statLabel}>Outstanding Balance</p>
        </div>
      </div>

      <div className={styles.progressRow}>
        {topClients.map((c, i) => (
          <div key={i} className={styles.progressItem}>
            <span className={styles.progressLabel}>{c.name}</span>
            <div className={styles.progressBar}>
              <div 
                className={styles.progressFill} 
                style={{ width: `${Math.max(5, (c.totalPaid / maxRevenue) * 100)}%`, background: i === 0 ? '#000' : '#666' }}
              ></div>
            </div>
            <span className="text-[10px] text-black/50 mt-1">{getCurrencySymbol(currency)}{formatValue(c.totalPaid)}</span>
          </div>
        ))}
      </div>

      <p className={styles.statsFooter}>
        {fastestPayerText} {topClientText}
      </p>
    </div>
  )
}
