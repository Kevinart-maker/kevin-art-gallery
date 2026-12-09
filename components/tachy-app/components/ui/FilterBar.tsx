'use client'

import { useState } from 'react'
import Image from 'next/image'
import styles from '@tachy/app/(dashboard)/invoices/invoices.module.css'
import { FaFilter, FaXmark } from "react-icons/fa6"

interface FilterBarProps {
  title: string
  badgeCount: number
  searchQuery: string
  setSearchQuery: (query: string) => void
  searchPlaceholder?: string
  hasFilters?: boolean
  activeFilter?: string
  onFilterChange?: (filter: string) => void
  filterOptions?: string[]
}

export default function FilterBar({ 
  title,
  badgeCount,
  searchQuery, 
  setSearchQuery,
  searchPlaceholder = 'Search...',
  hasFilters = false,
  activeFilter = 'all',
  onFilterChange,
  filterOptions = []
}: FilterBarProps) {
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  const handleStatusChange = (status: string) => {
    if (onFilterChange) onFilterChange(status)
    setIsMobileOpen(false)
  }

  return (
    <div className={styles.filtersRow}>
      <div className='flex items-center justify-between w-full lg:w-auto'>
        <div className={styles.activeFilters}>
          <span className='font-medium'>{title}</span>
          <div className={styles.filterBadge}>{badgeCount}</div>
        </div>
        
        {/* Mobile Filter Trigger */}
        {hasFilters && (
          <button className={styles.mobileFilterTrigger} onClick={() => setIsMobileOpen(true)}>
            <FaFilter size={16} className='text-black/60' />
          </button>
        )}
      </div>
      
      {/* Desktop Filters / Search */}
      <div className={`${styles.filterControls} ${hasFilters ? 'hidden lg:flex' : ''}`}>
        <div className={styles.filterSearch}>
          <input 
            type="text" 
            placeholder={searchPlaceholder} 
            className={`${styles.searchInput} p-2`} 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className='rounded-full border border-black/10 w-8 h-8 flex items-center justify-center overflow-hidden'>
            <Image src="/icons/search-figma.svg" alt="" width={16} height={16} />
          </div>
        </div>
      </div>

      {/* Mobile Filter Dialog / Desktop Dropdown Modal */}
      {hasFilters && isMobileOpen && (
        <div className={styles.filterOverlay} onClick={() => setIsMobileOpen(false)}>
          <div className={styles.filterDialog} onClick={e => e.stopPropagation()}>
            <div className={styles.dialogHeader}>
              <span className={styles.dialogTitle}>Select Status</span>
              <button className={styles.closeBtn} onClick={() => setIsMobileOpen(false)}>
                <FaXmark size={16} />
              </button>
            </div>
            
            <div className='flex flex-col gap-2'>
              {filterOptions.map((status) => (
                <button 
                  key={status}
                  className={`w-full text-left p-3 rounded-xl capitalize transition-colors ${activeFilter === status ? 'bg-black text-white' : 'hover:bg-black/5 text-black/60'}`}
                  onClick={() => handleStatusChange(status)}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
