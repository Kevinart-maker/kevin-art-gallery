import type { Metadata } from "next";
import ReadingLayout from "@/components/ReadingLayout";
import NumbersCarousel from "@/components/NumbersCarousel";
import { projects } from "@/lib/content";
import { FadeIn } from "@/components/articles/FadeIn";
import { H2, P, Strong, A } from "@/components/articles/Prose";
import LoopVideo from "@/components/LoopVideo";
import { TachyFrame } from "@tachy/embed/TachyFrame";

export const metadata: Metadata = {
  title: "Tachy case study",
  description: "Why I built Tachy, who it's for, and the decisions behind each screen.",
};

const screens = [
  {
    screen: "dashboard",
    title: "Dashboard",
    decision:
      "Money comes first. What you've been paid, what's due and how long you wait to get paid sit at the top, because that's the question you open the app with.",
  },
  {
    screen: "invoices",
    title: "Invoices",
    decision:
      "Pending, overdue, paid and drafts each get a tab, and overdue is never mixed in with pending. Pick an invoice and you see its milestones and every time the client opened it.",
  },
  {
    screen: "clients",
    title: "Clients and payment health",
    decision:
      "Every client gets one plain label: Excellent, Average or Slow payer. Under 7 days, under 30, over 30. A label you read in a second beats a chart you have to work out.",
  },
  {
    screen: "portal",
    title: "Client portal",
    height: 900,
    decision:
      "The client gets a link, not a PDF. They see what's paid, what's due now and what's still locked, and pay on the same page, so there's no gap between reading the invoice and paying it.",
  },
];

const numbers = [
  { value: "3", label: "Invoices sent" },
  { value: "£640", label: "Collected" },
  { value: "Same day", label: "Fastest payment" },
  { value: "4 days", label: "Slowest payment" },
  { value: "0", label: "Overdue" },
  { value: "1", label: "Still open" },
];

export default function TachyCaseStudy() {
  return (
    <ReadingLayout
      back={{ href: "/", label: "Return" }}
      othersLabel="Other projects"
      others={projects.map((p) => ({ href: p.href, title: p.title, desc: p.meta, current: p.href === "/projects/tachy" }))}
    >
    <FadeIn className="flex flex-col gap-[32px]">

      <article className="flex flex-col">
        <div>
        <header id="overview" data-chapter="Overview" className="flex flex-col gap-[24px] mb-[8px]" style={{ scrollMarginTop: 72 }}>
          <div className="flex items-center justify-between gap-[16px] flex-wrap">
            <div className="flex items-center gap-[12px]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/Tachy_Favicon.svg" alt="" className="w-[40px] h-[40px] shrink-0" />
              <div className="flex flex-col gap-[2px]">
                <h1 className="text-[16px] font-medium tracking-[-0.02em] text-[#1d1d1f] leading-[1.3]">Tachy</h1>
                <p className="text-[14px] text-[#6e6e73] font-sans leading-[1.4]">Invoicing for freelancers</p>
              </div>
            </div>
            <a
              href="https://usetachy.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-[8px] min-h-[36px] pl-[14px] pr-[8px] rounded-full bg-[#f5f5f7] hover:bg-[#ececef] transition-colors text-[14px] font-medium text-[#1d1d1f] shrink-0"
            >
              usetachy.com
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="11" fill="#1d1d1f" />
                <path d="M9.5 14.5l5-5M10 9.5h4.5V14" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>

          <div className="w-full aspect-video overflow-hidden rounded-[12px] border border-border bg-[#0a0a0c] shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_rgba(0,0,0,0.06)]">
            <LoopVideo
              src="/tachy-preview.mp4"
              poster="/tachy-preview-poster.jpg"
              ariaLabel="Tachy product walkthrough"
              className="block w-full h-full object-cover"
            />
          </div>
        </header>

        <H2>The problem</H2>
        <P>Freelancers do the work, send the invoice.. and then wait.</P>
        <P>
          Then comes the follow up. &ldquo;hey, hope you&apos;re well! just following up on the invoice 😊&rdquo;. You
          delete the emoji.. add it back.. send. A week later you do it again.
        </P>
        <P>
          The problem isn&apos;t the client. It&apos;s that <Strong>you&apos;re the system</Strong>. And people ignore
          people. Your phone bill never sends that message. It just says: pay by the 5th.
        </P>

        <H2>Who it&apos;s for</H2>
        <P>
          Solo freelancers and small studios who bill a handful of clients and don&apos;t have anyone doing their
          accounts. Photographers, social media managers, designers, writers, creatives. In the UK it pays out through Stripe, in Nigeria
          through Paystack.
        </P>
        <P>They don&apos;t want accounting software. They want to know who owes them, and to not be the one chasing.</P>

          <H2>The screens</H2>
          <P>This is the real Tachy UI with sample data, not screenshots. Click around.</P>
        </div>

        {screens.map((s) => (
          <figure key={s.screen} className="flex flex-col gap-[16px] mt-[24px] mb-[32px]">
            <TachyFrame screen={s.screen} title={`Tachy ${s.title}`} height={s.height} />
            <figcaption className="text-[16px] leading-[1.7] font-sans">
              <Strong>{s.title}.</Strong> {s.decision}
             </figcaption>
          </figure>
        ))}

        <div>
        <H2>The numbers</H2>
        <NumbersCarousel stats={numbers} />

        <P className="mt-[32px]">
          <A href="https://usetachy.com" underline>Try Tachy</A>
        </P>
        </div>
      </article>
    </FadeIn>
    </ReadingLayout>
  );
}
