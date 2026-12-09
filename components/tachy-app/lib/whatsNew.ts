// lib/whatsNew.ts
// The "What's new" announcements. One entry feeds every place a user sees it:
// the dashboard card, the notification in the bell, and the email broadcast
// (/api/cron/whats-new). Add new entries to the top; the first one is "latest".
//
// `notification` is stored verbatim in notifications.message. The bell matches
// on that exact text to show a link, and the broadcast uses it to skip anyone
// who already has it, so do not edit it once an entry has been broadcast.

export type WhatsNewEntry = {
  /** Stable id, used in the broadcast URL (?id=). Never reuse one. */
  id: string
  /** ISO date the feature shipped. */
  date: string
  title: string
  /** One sentence. Shown on the dashboard and as the email's opening line. */
  summary: string
  /** Short points for the email. Keep each under ~8 words. */
  points: string[]
  cta: { label: string; href: string }
  /** The exact text of the in-app notification. Frozen once broadcast. */
  notification: string
  /** Email subject line. */
  subject: string
}

export const WHATS_NEW: WhatsNewEntry[] = [
  {
    id: 'ai-assistants-2026-11',
    date: '2026-11-16',
    title: 'Use Tachy from your AI assistant',
    summary:
      'Connect Tachy to Claude, ChatGPT or Cursor, then ask it to draft invoices, chase late payers or tell you who owes you.',
    points: [
      'Draft and send invoices by asking',
      'See who is late and send reminders',
      'Set up recurring invoices',
      'Nothing is sent without your OK',
    ],
    cta: { label: 'Connect an assistant', href: '/settings#assistants' },
    notification: 'New: use Tachy from Claude, ChatGPT or Cursor. Connect it in Settings.',
    subject: 'New in Tachy: use it from your AI assistant',
  },
]

export function latestWhatsNew(): WhatsNewEntry | undefined {
  return WHATS_NEW[0]
}

export function findWhatsNew(id: string): WhatsNewEntry | undefined {
  return WHATS_NEW.find((entry) => entry.id === id)
}

/** The entry a stored notification message belongs to, if it is an announcement. */
export function whatsNewForNotification(message: string): WhatsNewEntry | undefined {
  return WHATS_NEW.find((entry) => entry.notification === message)
}
