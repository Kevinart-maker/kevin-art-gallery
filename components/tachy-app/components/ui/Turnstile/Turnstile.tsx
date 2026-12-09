'use client'

import { useEffect } from 'react'

/** Demo: no bot check, just report a token straight away. */
export default function Turnstile({ onVerify }: { onVerify: (token: string) => void; onError?: () => void; onExpire?: () => void }) {
  useEffect(() => { onVerify('demo-token') }, [onVerify])
  return null
}
