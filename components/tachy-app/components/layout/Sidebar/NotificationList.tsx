'use client'

import Link from '@tachy/shims/link'
import { formatDistanceToNow } from 'date-fns'
import { LuArrowRight, LuSparkles } from 'react-icons/lu'
import { whatsNewForNotification } from '@tachy/lib/whatsNew'

export type Notification = {
  id: string
  message: string
  is_read: boolean
  created_at: string
}

/**
 * The list inside the bell popover. Shared by the mobile and desktop popovers.
 * Announcements (see lib/whatsNew) get a sparkle and a link to try the feature.
 */
export default function NotificationList({
  notifications,
  onRead,
  onNavigate,
}: {
  notifications: Notification[]
  onRead: (id: string) => void
  onNavigate?: () => void
}) {
  if (notifications.length === 0) {
    return <div className="p-8 text-center text-black/40 text-[13px]">You&apos;re all caught up</div>
  }

  return (
    <ul className="m-0 p-0 list-none">
      {notifications.map((n) => {
        const entry = whatsNewForNotification(n.message)
        return (
          <li
            key={n.id}
            onClick={() => !n.is_read && onRead(n.id)}
            className={`px-4 py-3.5 border-b border-black/5 last:border-b-0 cursor-pointer transition-colors hover:bg-black/[0.02] flex gap-3 ${!n.is_read ? 'bg-black/[0.025]' : ''}`}
          >
            <span className="w-2 shrink-0 pt-1.5">
              {!n.is_read && <span className="block w-1.5 h-1.5 rounded-full bg-black" aria-label="Unread" />}
            </span>
            <div className="flex flex-col gap-1 min-w-0 flex-1">
              {entry && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-black/45">
                  <LuSparkles size={11} /> What&apos;s new
                </span>
              )}
              <span className={`text-[13px] leading-snug ${!n.is_read ? 'font-medium text-black' : 'text-black/60'}`}>
                {entry ? entry.title : n.message}
              </span>
              {entry && (
                <Link
                  href={entry.cta.href}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (!n.is_read) onRead(n.id)
                    onNavigate?.()
                  }}
                  className="inline-flex items-center gap-1 w-fit text-[12px] font-medium text-black underline-offset-2 hover:underline"
                >
                  {entry.cta.label} <LuArrowRight size={12} />
                </Link>
              )}
              <span className="text-[11px] text-black/35">
                {formatDistanceToNow(new Date(n.created_at), { addSuffix: true })}
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
