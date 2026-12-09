'use client'

import PortalView from '@tachy/app/portal/[id]/PortalView'
import { demoInvoices } from './mockData'

/** The page a client opens from their invoice link, with the sample invoice. */
export default function DemoPortal() {
  const invoice = demoInvoices[0]
  return <PortalView invoice={{ ...invoice, profiles: { preferred_gateway: 'stripe' } }} />
}
