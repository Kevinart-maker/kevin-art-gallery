import styles from '@tachy/app/(dashboard)/invoices/invoices.module.css'
import { getCurrencySymbol } from '@tachy/utils/currency'
import Link from '@tachy/shims/link'
import Image from 'next/image'
import AnimatedSubmitButton from '../ui/AnimatedSubmitButton/AnimatedSubmitButton'

export default function ClientPreview({ client, currency }: { client: any, currency: string }) {
  if (!client) {
    return (
      <div className={styles.previewContainer}>
        <div className={styles.previewEmpty}>Select a client to view their scorecard</div>
      </div>
    )
  }

  const formatValue = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount)
  }

  return (
    <div style={{ flex: 1 }} className='border border-black/10 rounded-[30px] overflow-hidden'>
      <div className={styles.previewContainer}>
        <div className={styles.previewHeader}>
        <div className={styles.previewTitleRow}>
          <div>
            <div className={styles.previewLabel}>Client Overview</div>
            <div className={styles.previewNumRow}>
              <h2 className={styles.previewNum}>{client.name}</h2>
              {client.healthStatus && (
                <div className={styles.previewBadge} style={{ 
                  color: client.healthColor === 'green' ? '#166534' : client.healthColor === 'red' ? '#991b1b' : '#854d0e',
                  backgroundColor: client.healthColor === 'green' ? '#f0fdf4' : client.healthColor === 'red' ? '#fef2f2' : '#fefce8',
                  borderColor: client.healthColor === 'green' ? '#bbf7d0' : client.healthColor === 'red' ? '#fecaca' : '#fef08a'
                }}>
                  {client.healthColor === 'green' && '🟢 '}
                  {client.healthColor === 'red' && '🔴 '}
                  {client.healthColor === 'yellow' && '🟡 '}
                  {client.healthColor === 'blue' && '🔵 '}
                  {client.healthStatus}
                </div>
              )}
            </div>
            {client.company && <div className="text-[14px] text-black/60 mt-1">{client.company}</div>}
          </div>
        </div>
      </div>

      <div className={styles.milestonesGrid}>
        <div className='border border-black/10 rounded-[15px] overflow-hidden w-full'>
          <div className={styles.milestoneCard}>
            <div className={styles.milestoneSub}>Lifetime Value (LTV)</div>
            <div className={styles.milestoneAmountWrapper}>
              <span className={styles.milestoneCurrency}>{getCurrencySymbol(currency)}</span>
              <span className={styles.milestoneAmount}>{formatValue(client.totalPaid)}</span>
            </div>
            <div className="text-[11px] text-black/40">Total revenue collected</div>
          </div>
        </div>

        <div className='border border-black/10 rounded-[15px] overflow-hidden w-full'>
          <div className={styles.milestoneCard}>
            <div className={styles.milestoneSub}>Outstanding Balance</div>
            <div className={styles.milestoneAmountWrapper}>
              <span className={styles.milestoneCurrency}>{getCurrencySymbol(currency)}</span>
              <span className={styles.milestoneAmount}>{formatValue(client.totalPending)}</span>
            </div>
            <div className="text-[11px] text-black/40">Pending invoices</div>
          </div>
        </div>

        <div className='border border-black/10 rounded-[15px] overflow-hidden w-full'>
          <div className={styles.milestoneCard}>
            <div className={styles.milestoneSub}>Avg. Speed</div>
            <div className={styles.milestoneAmountWrapper}>
              <span className={styles.milestoneAmount}>
                {client.avgDaysToPay !== null ? client.avgDaysToPay : '--'}
              </span>
              <span className={styles.milestoneCurrency} style={{marginLeft: '4px'}}>days</span>
            </div>
            <div className="text-[11px] text-black/40">From issue to paid</div>
          </div>
        </div>
      </div>

      <div className={styles.customerCard}>
        <div className={styles.customerLabel}>Contact Information</div>
        <div className="flex flex-col gap-3 mt-2">
          {client.email ? (
             <div className="text-[14px] flex items-center gap-2">
               <span className="text-black/50">Email:</span>
               <a href={`mailto:${client.email}`} className="text-blue-600 hover:underline">{client.email}</a>
             </div>
          ) : (
            <div className="text-[14px] text-black/40 italic">No email provided</div>
          )}
          
          {client.address ? (
             <div className="text-[14px] flex gap-2">
               <span className="text-black/50">Address:</span>
               <span className="text-black/80 max-w-[250px]">{client.address}</span>
             </div>
          ) : (
             <div className="text-[14px] flex gap-2">
               <span className="text-black/50">Address:</span>
               <span className="text-black/40 italic">No address provided</span>
             </div>
          )}
        </div>
      </div>
      
      <div className="flex-1"></div>

      <div className={styles.previewFooter}>
        <div className={styles.footerStats}>
          <div className={styles.footerStatItem}>
            <span className={styles.footerStatLabel}>Total Invoices</span>
            <span className={styles.footerStatAmount}>{client.invoiceCount}</span>
          </div>
        </div>
        <Link 
          href={`/invoices?search=${encodeURIComponent(client.name)}&tab=all`} 
          className='hidden md:block'
        >
          <AnimatedSubmitButton 
            idleText={
              <>
                View Invoice History
                <Image src="/icons/goto.svg" alt="" width={12} height={12} />
              </>
            }
          />
        </Link>
      </div>

      <Link 
        href={`/invoices?search=${encodeURIComponent(client.name)}&tab=all`} 
        className='md:hidden w-full mt-4'
      >
        <AnimatedSubmitButton 
          className='w-full justify-center py-4'
          idleText={
            <>
              View Invoice History
              <Image src="/icons/goto.svg" alt="" width={12} height={12} />
            </>
          }
        />
      </Link>
    </div>
  </div>
  )
}
