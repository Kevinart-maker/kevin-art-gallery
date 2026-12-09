'use client'

import { useState } from 'react'
import { gatewayForCurrency } from '@tachy/utils/currency'

export interface PayableInvoice {
  id: string
  currency?: string | null
}

/** Demo version of the payment hook: shows the button states, never charges anyone. */
export function useInvoicePayment(invoice: PayableInvoice) {
  const [isPaying, setIsPaying] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null)
  const gateway = gatewayForCurrency(invoice.currency)

  const pay = async (_milestoneId?: string) => {
    setIsPaying(true)
    setError(null)
    await new Promise((r) => setTimeout(r, 900))
    setIsPaying(false)
    setError('This is a demo, so no payment was taken.')
    setTimeout(() => setError(null), 4000)
  }

  return { isPaying, error, setError, turnstileToken, setTurnstileToken, gateway, pay }
}
