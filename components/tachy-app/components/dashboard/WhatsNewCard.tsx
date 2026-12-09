import Link from '@tachy/shims/link'
import { LuArrowRight, LuSparkles } from 'react-icons/lu'
import Button from '@tachy/components/ui/Button/Button'
import { latestWhatsNew } from '@tachy/lib/whatsNew'

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

/** The latest "What's new" entry, on the dashboard under the stats. */
export default function WhatsNewCard() {
  const entry = latestWhatsNew()
  if (!entry) return null

  return (
    <section
      aria-labelledby="whats-new-title"
      className="border border-black/10 rounded-[15px] p-6 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
    >
      <div className="flex items-start gap-4 min-w-0">
        <div className="w-10 h-10 rounded-[10px] bg-white border border-black/[0.06] flex items-center justify-center shrink-0 text-black/70">
          <LuSparkles size={18} />
        </div>
        <div className="flex flex-col gap-1 min-w-0">
          <span className="font-instrument-sans text-[12px] font-medium text-black/45">
            What&apos;s new · {formatDate(entry.date)}
          </span>
          <h2 id="whats-new-title" className="font-instrument-sans text-[20px] font-medium text-black m-0 leading-snug">
            {entry.title}
          </h2>
          <p className="font-instrument-sans text-[14px] text-black/55 m-0 leading-relaxed max-w-[600px]">
            {entry.summary}
          </p>
        </div>
      </div>

      <Link href={entry.cta.href} className="shrink-0 self-start md:self-center">
        <Button>
          {entry.cta.label}
          <LuArrowRight size={14} />
        </Button>
      </Link>
    </section>
  )
}
