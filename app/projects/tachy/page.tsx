import type { Metadata } from "next";
import SubPage from "@/components/SubPage";
import { FadeIn } from "@/components/articles/FadeIn";
import { H2, P, Strong, A } from "@/components/articles/Prose";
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
    <SubPage>
    <FadeIn className="flex flex-col gap-[32px] pt-[32px]">

      <article className="flex flex-col">
        <div className="max-w-[640px]">
        <header className="flex flex-col gap-[8px] mb-[8px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/Tachy_Favicon.svg" alt="" className="w-[40px] h-[40px] mb-[8px]" />
          <h1 className="text-[32px] leading-[1.15] font-semibold tracking-[-0.04em] text-[#1d1d1f]">Tachy</h1>
          <p className="text-[14px] text-foreground opacity-80 font-sans flex gap-4 items-center">
            <span>Invoicing for freelancers</span> <span>·</span>
            <a
              href="https://usetachy.com"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline cursor-pointer decoration-border underline-offset-4"
            >
              usetachy.com
            </a>
          </p>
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
            <figcaption className="max-w-[640px] text-[16px] leading-[1.7] font-sans">
              <Strong>{s.title}.</Strong> {s.decision}
             </figcaption>
          </figure>
        ))}

        <div className="max-w-[640px]">
        <H2>The numbers</H2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-[8px] mb-[16px]">
          {numbers.map((n) => (
            <div key={n.label} className="border border-border rounded-[10px] p-[16px] flex flex-col gap-[4px]">
              <dt className="text-[24px] font-semibold font-sans tracking-[-0.02em] text-black dark:text-white">
                {n.value}
              </dt>
              <dd className="text-[14px] font-sans opacity-80">{n.label}</dd>
            </div>
          ))}
        </dl>

        <P className="mt-[32px]">
          <A href="https://usetachy.com">Try Tachy</A>
        </P>
        </div>
      </article>
    </FadeIn>
    </SubPage>
  );
}
