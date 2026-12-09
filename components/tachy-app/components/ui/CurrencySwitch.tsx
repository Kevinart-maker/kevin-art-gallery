'use client'

import { useTransition } from 'react'
import { useRouter } from '@tachy/shims/navigation'
import { getCurrencySymbol } from '@tachy/utils/currency'
import { setViewCurrency } from '@tachy/app/(dashboard)/viewCurrencyAction'

/**
 * Switches the dashboards between currencies. Tachy never converts, so each
 * currency's totals stand on their own. Renders nothing for an account that
 * only invoices in one currency.
 */
export default function CurrencySwitch({ options, value }: { options: string[]; value: string }) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  if (options.length < 2) return null

  const choose = (code: string) => {
    if (code === value) return
    startTransition(async () => {
      await setViewCurrency(code)
      router.refresh()
    })
  }

  return (
    <div
      role="radiogroup"
      aria-label="Show totals in"
      className={`inline-flex items-center gap-0.5 rounded-full bg-black/[0.05] p-0.5 font-instrument-sans transition-opacity ${pending ? 'opacity-60' : ''}`}
    >
      {options.map((code) => {
        const active = code === value
        return (
          <button
            key={code}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => choose(code)}
            className={`rounded-full px-3 py-1 text-[12px] font-medium transition-colors ${
              active ? 'bg-white text-black shadow-[0_1px_2px_rgba(0,0,0,0.08)]' : 'text-black/50 hover:text-black'
            }`}
          >
            {getCurrencySymbol(code).trim()} {code}
          </button>
        )
      })}
    </div>
  )
}
