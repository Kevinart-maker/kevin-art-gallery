import styles from '@tachy/app/(dashboard)/invoices/invoices.module.css'
import Image from 'next/image'
import { FaFilter } from 'react-icons/fa6'

export default function InvoicesPreviewFilter({
  activeTab, 
  setActiveTab, 
  counts
}: {
  activeTab: string, 
  setActiveTab: (tab: string) => void, 
  counts: any
}) {
  return (
    <div className={styles.tabsRow}>
        <div className='hidden md:flex items-center gap-2 overflow-x-auto no-scrollbar'>
          <button 
            className={activeTab === 'all' ? styles.tabActive : styles.tab}
            onClick={() => setActiveTab('all')}
          >
            All invoices
          </button>
          <button 
            className={activeTab === 'draft' ? styles.tabActive : styles.tab}
            onClick={() => setActiveTab('draft')}
          >
              Draft <span className={styles.tabCount}>{counts.draft}</span>
          </button>
          <button 
            className={activeTab === 'paid' ? styles.tabActive : styles.tab}
            onClick={() => setActiveTab('paid')}
          >
              Paid <span className={styles.tabCount}>{counts.paid}</span>
          </button>
          <button 
            className={activeTab === 'overdue' ? styles.tabActive : styles.tab}
            onClick={() => setActiveTab('overdue')}
          >
              Overdue <span className={styles.tabCount}>{counts.overdue}</span>
          </button>
          <button 
            className={activeTab === 'pending' ? styles.tabActive : styles.tab}
            onClick={() => setActiveTab('pending')}
          >
              Pending <span className={styles.tabCount}>{counts.pending}</span>
          </button>
        </div>

        <div className='hidden md:flex items-center gap-2 shrink-0'>
          <button className={`${styles.printBtn} md:hidden`}>
              <FaFilter size={14} className='text-black/60' />
          </button>
          <button className={styles.printBtn}>
              <Image src="/icons/printer.svg" alt="Print" width={20} height={20} />
          </button>
        </div>
    </div>
  )
}