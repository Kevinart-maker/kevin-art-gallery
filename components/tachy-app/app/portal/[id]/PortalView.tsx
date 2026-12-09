'use client'

import Link from '@tachy/shims/link'
import { FiCheck, FiLock, FiExternalLink, FiShield, FiFileText } from 'react-icons/fi'
import styles from './portal.module.css'
import { formatMoney } from '@tachy/utils/currency'
import { useInvoicePayment } from '@tachy/components/invoices/useInvoicePayment'
import PaymentErrorToast from '@tachy/components/invoices/PaymentErrorToast'
import Turnstile from '@tachy/components/ui/Turnstile/Turnstile'
import {
  getVaultPhases,
  getCurrentPhase,
  isFullyPaid,
  getAmountDue,
  getGatewayLabel,
  getProcessorName,
  getLastUpdatedAt,
  formatLastUpdated,
  type VaultMilestone,
} from '@tachy/utils/vault'

function formatDueDate(dateStr: string | null | undefined) {
  if (!dateStr) return null
  const date = new Date(dateStr)
  if (isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric' }).format(date)
}

export interface PortalInvoice {
  id: string
  invoice_number: string
  customer_name: string
  customer_company?: string | null
  currency?: string | null
  grand_total: number
  due_date?: string | null
  short_code?: string | null
  date_issued?: string | null
  status?: string | null
  paid_at?: string | null
  link_shared_at?: string | null
  client_payment_gateway?: string | null
  profiles?: { preferred_gateway?: string | null } | null
  milestones?: VaultMilestone[] | null
}

export default function PortalView({
  invoice,
}: {
  invoice: PortalInvoice
}) {
  const { isPaying, error, setTurnstileToken, pay, gateway } = useInvoicePayment(invoice)

  const invoiceCurrency = (invoice.currency || 'GBP').toUpperCase()
  // Always the invoice's own currency. Tachy never converts.
  const fmtMoney = (amount: number) => formatMoney(amount, invoiceCurrency)

  const phases = getVaultPhases(invoice.milestones, invoice.status)
  const currentPhase = getCurrentPhase(phases)
  const fullyPaid = isFullyPaid(phases, invoice.status)
  const amountDue = getAmountDue(phases, invoice.grand_total, invoice.status)
  const gatewayLabel = getGatewayLabel()
  const processorName = getProcessorName(gateway)

  const projectTitle = invoice.customer_company || `Invoice #${invoice.invoice_number}`
  const lastUpdated = getLastUpdatedAt(invoice, invoice.milestones)

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.pageHeading}>Client Portal</h1>

        <div className={styles.body}>
          <div className={styles.titleBlock}>
            <h2 className={styles.projectTitle}>{projectTitle}</h2>
            <p className={styles.preparedFor}>
              Prepared for: <span>{invoice.customer_name}</span>
            </p>
            {lastUpdated && <p className={styles.lastUpdated}>Last updated: {formatLastUpdated(lastUpdated)}</p>}
          </div>

          <div className={styles.summaryCard}>
            <div className={styles.summaryTop}>
              <div className={styles.badgeRow}>
                <span className={fullyPaid ? styles.pillDark : styles.pillLight}>
                  {fullyPaid ? 'Fully Paid' : 'Current Milestone'}
                </span>
                {!fullyPaid && currentPhase && (
                  <span className={styles.phaseNote}>
                    Phase {currentPhase.phaseNumber}: {currentPhase.name}
                  </span>
                )}
              </div>

              <div className={styles.amountBlock}>
                <span className={styles.amountLabel}>{fullyPaid ? 'Total Paid' : 'Amount Due'}</span>
                <span className={styles.amountValue}>{fmtMoney(fullyPaid ? invoice.grand_total : amountDue)}</span>
                {!fullyPaid && invoice.due_date && (
                  <span className={styles.dueDate}>Due by {formatDueDate(invoice.due_date)}</span>
                )}
                {fullyPaid && <span className={styles.dueDate}>All milestones settled</span>}
              </div>
            </div>

            {!fullyPaid && (
              <>
                <div className={styles.payWrapper}>
                  <button
                    className={styles.payButton}
                    onClick={() => pay(currentPhase?.id)}
                    disabled={isPaying}
                  >
                    {isPaying ? 'Processing...' : gatewayLabel}
                    <FiExternalLink size={14} />
                  </button>
                </div>

                <div className={styles.trustRow}>
                  <FiShield size={13} />
                  <span>256-bit encryption via {processorName}</span>
                </div>

                <Turnstile onVerify={(token) => setTurnstileToken(token)} />
              </>
            )}
          </div>

          <div className={styles.timelineCard}>
            <h3 className={styles.timelineHeading}>Project Timeline &amp; Vault</h3>

            <div className={styles.timeline}>
              <div className={styles.timelineLine} />
              {phases.length === 0 && (
                <p className={styles.emptyState}>No milestones have been added to this invoice yet.</p>
              )}
              {phases.map((phase) => (
                <div
                  key={phase.id ?? phase.phaseNumber}
                  className={styles.timelineRow}
                  data-status={phase.status}
                >
                  <div className={styles.timelineIcon} data-status={phase.status}>
                    {phase.status === 'unlocked' ? <FiCheck size={18} /> : <FiLock size={16} />}
                  </div>
                  <div className={styles.timelineContent}>
                    <span className={phase.status === 'unlocked' ? styles.pillDark : styles.pillLight}>
                      {phase.status === 'unlocked' && 'Paid & Unlocked'}
                      {phase.status === 'current' && 'Payment Required'}
                      {phase.status === 'locked' && 'Locked'}
                    </span>
                    <span className={styles.phaseLabel}>
                      Phase {phase.phaseNumber}
                      {phase.status === 'current' ? ' - Current' : ''}
                    </span>
                    <h4 className={styles.phaseTitle}>{phase.name}</h4>
                    {phase.description && <p className={styles.phaseDescription}>{phase.description}</p>}
                    <p className={styles.phaseAmount}>
                      {phase.status === 'unlocked' && `${fmtMoney(phase.amount)} settled`}
                      {phase.status === 'current' && `${fmtMoney(phase.amount)} to unlock`}
                      {phase.status === 'locked' && fmtMoney(phase.amount)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Link href={`/${invoice.short_code ?? `pay/${invoice.id}`}`} className={styles.invoiceLink}>
            <FiFileText size={13} />
            View full invoice
          </Link>
        </div>
      </div>

      <PaymentErrorToast error={error} />
    </div>
  )
}
