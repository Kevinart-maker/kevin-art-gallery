'use client'

import { FiAlertCircle } from 'react-icons/fi'
import { motion, AnimatePresence } from 'motion/react'

const springConfig = {
  type: 'spring' as const,
  mass: 0.5,
  stiffness: 70,
  damping: 26,
}

export default function PaymentErrorToast({ error }: { error: string | null }) {
  return (
    <AnimatePresence>
      {error && (
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={springConfig}
          style={{
            position: 'fixed',
            bottom: '24px',
            left: '24px',
            zIndex: 9999,
            background: '#FEE2E2',
            border: '1px solid #FECACA',
            color: '#991B1B',
            padding: '10px 14px',
            borderRadius: '10px',
            boxShadow: '0 8px 16px rgba(0, 0, 0, 0.06)',
            maxWidth: '300px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontFamily: 'var(--font-instrument-sans)',
            fontSize: '12px',
            fontWeight: 500,
          }}
        >
          <FiAlertCircle size={14} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
