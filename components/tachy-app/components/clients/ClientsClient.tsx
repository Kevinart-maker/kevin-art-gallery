'use client'

import { useState, useEffect } from 'react'
import { useRouter } from '@tachy/shims/navigation'
import Image from 'next/image'
import styles from '@tachy/app/(dashboard)/invoices/invoices.module.css'
import { ClientData, createClientAction } from '@tachy/app/(dashboard)/clients/actions'
import AnimatedSubmitButton from '@tachy/components/ui/AnimatedSubmitButton/AnimatedSubmitButton'
import { getProfile } from '@tachy/app/(dashboard)/invoices/actions'
import CurrencySwitch from '@tachy/components/ui/CurrencySwitch'
import ClientsStats from './ClientsStats'
import ClientPreview from './ClientPreview'
import { motion } from 'motion/react'
import Button from '../ui/Button/Button'
import FilterBar from '../ui/FilterBar'
import { BiSolidAddToQueue } from "react-icons/bi";
import { FaArrowLeft } from 'react-icons/fa'
import { FiLock, FiCheck, FiArrowRight } from 'react-icons/fi'
import { getUserPlan } from '@tachy/lib/plan'
import { canAddClient } from '@tachy/lib/gates'


interface ClientsClientProps {
  initialClients: (ClientData & { 
    totalPaid: number; 
    totalPending: number; 
    invoiceCount: number; 
    avgDaysToPay: number | null;
    healthStatus: string;
    healthColor: string;
  })[]
  /** Money totals are in this currency only; Tachy never converts. */
  currency: string
  currencyOptions: string[]
}

export default function ClientsClient({ initialClients, currency, currencyOptions }: ClientsClientProps) {
  const router = useRouter()
  const [clients, setClients] = useState(initialClients)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedClient, setSelectedClient] = useState<any>(initialClients[0] || null)

  // Switching currency refetches on the server; take the new totals.
  useEffect(() => {
    setClients(initialClients)
    setSelectedClient((prev: { id?: string } | null) => initialClients.find(c => c.id === prev?.id) || initialClients[0] || null)
  }, [initialClients])
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false)
  const [pricingTier, setPricingTier] = useState('free')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false)
  
  const [newClientData, setNewClientData] = useState<ClientData>({
    name: '',
    company: '',
    email: '',
    address: ''
  })
  const [addError, setAddError] = useState('')

  useEffect(() => {
    async function loadProfileData() {
      const profile = await getProfile()
      const plan = getUserPlan(profile as any)
      setPricingTier(plan === 'free' ? 'free' : 'pro')
    }
    loadProfileData()
  }, [])

  // Mobile detection for routing
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 1024)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    (c.company && c.company.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  const handleSelectClient = (client: any) => {
    setSelectedClient(client)
    if (isMobile) {
      setIsMobileDetailOpen(true)
    }
  }

  const handleAddClient = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setAddError('')
    try {
      const result = await createClientAction(newClientData)
      // Refresh list
      const enrichedNewClient = { 
        ...result, 
        totalPaid: 0, 
        totalPending: 0, 
        invoiceCount: 0, 
        avgDaysToPay: null, 
        healthStatus: 'New Client', 
        healthColor: 'blue' 
      }
      const updatedClients = [enrichedNewClient, ...clients]
      setClients(updatedClients)
      setIsAddModalOpen(false)
      setNewClientData({ name: '', company: '', email: '', address: '' })
      setSelectedClient(enrichedNewClient)
    } catch (err: any) {
      console.error(err)
      setAddError(err.message || 'Failed to create client')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Clients</h1>
        <div className="flex items-center gap-3">
        <CurrencySwitch options={currencyOptions} value={currency} />
        <Button onClick={() => {
          if (!canAddClient(pricingTier === 'free' ? 'free' : 'pro', clients.length)) {
            setIsUpgradeModalOpen(true)
          } else {
            setAddError('')
            setIsAddModalOpen(true)
          }
        }}>
          Add New Client
          <BiSolidAddToQueue />
        </Button>
        </div>
      </div>

      {/* Upgrade Modal for Sandbox limits */}
      {isUpgradeModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[2000] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-[24px] shadow-2xl w-full max-w-md overflow-hidden border border-black/5"
          >
            <div className="p-8 relative">
              <div className="w-12 h-12 rounded-full bg-[#FFEAEB] text-[#DA2D36] flex items-center justify-center mb-6">
                <FiLock size={22} />
              </div>
              <h2 className="font-instrument-serif text-3xl text-black mb-2">Your first client is free</h2>
              <p className="text-[14px] text-black/55 mb-6 leading-relaxed font-instrument-sans">
                The Free plan covers <strong>one client</strong>, with every feature.
                To add a second client, upgrade to Pro for £12 a month.
              </p>

              <div className="bg-[#F9F9F9] rounded-2xl p-5 mb-8 flex flex-col gap-3.5 border border-black/5">
                <span className="text-[11px] font-bold text-black/40 uppercase tracking-wider font-instrument-sans">With Pro you get:</span>
                
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#E6F4EA] text-[#137333] flex items-center justify-center shrink-0 mt-0.5"><FiCheck size={12} /></div>
                  <span className="text-xs md:text-sm text-black/80 font-medium font-instrument-sans"><strong>More than one client</strong></span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#E6F4EA] text-[#137333] flex items-center justify-center shrink-0 mt-0.5"><FiCheck size={12} /></div>
                  <span className="text-xs md:text-sm text-black/80 font-medium font-instrument-sans"><strong>Late payment interest</strong>, under the UK Late Payment Act</span>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-full bg-[#E6F4EA] text-[#137333] flex items-center justify-center shrink-0 mt-0.5"><FiCheck size={12} /></div>
                  <span className="text-xs md:text-sm text-black/80 font-medium font-instrument-sans"><strong>Tax reserve</strong>, to set aside 20% or 30% of what you are paid</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsUpgradeModalOpen(false)}
                  className="flex-1 px-5 py-3 rounded-full text-[13px] font-semibold border border-black/10 hover:bg-black/5 transition-all font-instrument-sans cursor-pointer text-center"
                >
                  Stay on Free
                </button>
                <a href="/upgrade" className="flex-1 no-underline" onClick={() => setIsUpgradeModalOpen(false)}>
                  <button 
                    type="button"
                    className="w-full px-5 py-3 rounded-full text-[13px] font-semibold bg-black text-white hover:bg-black/80 transition-all font-instrument-sans cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Upgrade</span>
                    <FiArrowRight size={12} />
                  </button>
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[2000] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="bg-white rounded-[20px] shadow-2xl w-full max-w-md overflow-hidden"
          >
            <div className="p-8">
              <h2 className="font-instrument-serif text-3xl mb-1">New Client Profile</h2>
              <p className="text-[14px] text-black/50 mb-8 font-instrument-sans">Add a client to your directory to start tracking their financial health.</p>
              
              <form onSubmit={handleAddClient} className="flex flex-col gap-5">
                {addError && (
                  <div className="bg-red-50 text-red-650 px-4 py-3 rounded-xl text-xs font-semibold font-instrument-sans border border-red-200 leading-normal">
                    {addError}
                  </div>
                )}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-black/40 uppercase ml-1 font-instrument-sans">Client Name</label>
                  <input 
                    required
                    className="w-full bg-[#F7F7F7] border border-black/5 rounded-xl px-4 py-3 text-[15px] outline-none focus:border-black/20 transition-colors font-instrument-sans"
                    placeholder="e.g. John Doe"
                    value={newClientData.name}
                    onChange={e => setNewClientData({...newClientData, name: e.target.value})}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-black/40 uppercase ml-1 font-instrument-sans">Company</label>
                  <input 
                    className="w-full bg-[#F7F7F7] border border-black/5 rounded-xl px-4 py-3 text-[15px] outline-none focus:border-black/20 transition-colors font-instrument-sans"
                    placeholder="e.g. Acme Corp"
                    value={newClientData.company}
                    onChange={e => setNewClientData({...newClientData, company: e.target.value})}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-black/40 uppercase ml-1 font-instrument-sans">Email</label>
                  <input 
                    type="email"
                    className="w-full bg-[#F7F7F7] border border-black/5 rounded-xl px-4 py-3 text-[15px] outline-none focus:border-black/20 transition-colors font-instrument-sans"
                    placeholder="hello@client.com"
                    value={newClientData.email}
                    onChange={e => setNewClientData({...newClientData, email: e.target.value})}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[12px] font-semibold text-black/40 uppercase ml-1 font-instrument-sans">Address</label>
                  <textarea 
                    className="w-full bg-[#F7F7F7] border border-black/5 rounded-xl px-4 py-3 text-[15px] outline-none focus:border-black/20 transition-colors min-h-[100px] resize-none font-instrument-sans"
                    placeholder="Business address..."
                    value={newClientData.address}
                    onChange={e => setNewClientData({...newClientData, address: e.target.value})}
                  />
                </div>

                <div className="flex gap-3 mt-4">
                  <button 
                    type="button" 
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 px-6 py-3 rounded-full text-[14px] font-semibold border border-black/10 hover:bg-black/5 transition-colors font-instrument-sans"
                  >
                    Cancel
                  </button>
                  <AnimatedSubmitButton 
                    type="submit" 
                    disabled={isSubmitting} 
                    isLoading={isSubmitting}
                    idleText="Create Client"
                    successText="Added!"
                    className="flex-1"
                  />
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}

      <ClientsStats clients={clients} currency={currency} />

      <FilterBar 
        title="All Clients"
        badgeCount={filteredClients.length}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        searchPlaceholder="Search by name or company..."
      />

      <div className={styles.mainContent}>
        <div className={styles.listContainer}>
          <div className={styles.listHeader} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
             <span className="text-[14px] font-medium">Directory</span>
          </div>

          <div className={styles.rowsContainer}>
            {filteredClients.map((client) => {
              const isSelected = selectedClient?.id === client.id

              return (
                <div 
                  key={client.id}
                  className={`${styles.invoiceRow} ${isSelected && !isMobile ? styles.invoiceRowSelected : ''}`}
                  onClick={() => handleSelectClient(client)}
                >
                  <div className="flex items-center gap-3">
                    <div className={styles.rowUser}>
                       <span className="font-instrument-sans text-[12px] font-medium text-black/60 uppercase">
                         {client.name.substring(0, 2)}
                       </span>
                    </div>
                    <div className={styles.rowInfo}>
                      <span className={styles.rowId}>{client.name}</span>
                      <span className={styles.rowDue}>{client.company || 'Independent'}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                     <span className="font-instrument-sans text-[13px] font-semibold text-black/80">
                        {client.healthStatus === 'Excellent Payer' ? '🟢' : client.healthStatus === 'Slow Payer' ? '🔴' : client.healthStatus === 'Neutral' || client.healthStatus === 'Average Payer' ? '🟡' : '🔵'}
                     </span>
                  </div>
                </div>
              )
            })}
            
            {filteredClients.length === 0 && (
              <div className="text-center py-10 text-[14px] text-black/40">
                No clients found matching your search.
              </div>
            )}
          </div>
        </div>

        {/* Desktop Preview */}
        {!isMobile && (
          <ClientPreview client={selectedClient} currency={currency} />
        )}

        {/* Mobile Detail Overlay */}
        {isMobile && isMobileDetailOpen && selectedClient && (
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed inset-0 bg-[#f7f7f7] z-[3000] overflow-y-auto p-4 lg:hidden"
          >
            <button 
              onClick={() => setIsMobileDetailOpen(false)}
              className="flex items-center gap-2 text-[14px] text-black/60 mb-6 font-instrument-sans font-medium hover:text-black"
            >
              <FaArrowLeft />
              Back to Clients
            </button>
            
            <ClientPreview client={selectedClient} currency={currency} />
          </motion.div>
        )}
      </div>
    </div>
  )
}
