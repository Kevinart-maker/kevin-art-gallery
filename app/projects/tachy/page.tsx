import type { Metadata } from "next";
import ReadingLayout from "@/components/ReadingLayout";
import { projects } from "@/lib/content";
import { FadeIn } from "@/components/articles/FadeIn";
import { H2, P, Strong, A, UL, LI } from "@/components/articles/Prose";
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
      "The dashboard puts money first. When a freelancer opens Tachy, the first thing they want to know is how much they've been paid and how much is still owed, so that's exactly what they see before anything else.",
  },
  {
    screen: "invoices",
    title: "Invoices",
    decision:
      "Overdue invoices are kept apart from pending ones, so there's never any digging to find what needs chasing. Opening an invoice shows its milestones and every time the client has viewed it, so the freelancer always knows where things stand.",
  },
  {
    screen: "clients",
    title: "Clients",
    decision:
      "Each client has a single, plain rating instead of charts or scores to work out. At a glance, a freelancer can tell who reliably pays on time and who usually needs a reminder.",
  },
  {
    screen: "portal",
    title: "Client portal",
    height: 900,
    decision:
      "This is what the client sees when they open their link. It clearly shows what's been paid, what's due now and what's still locked, with a way to pay right on the page. The aim was to make paying feel as easy as possible, because the easier it is for the client, the sooner the freelancer gets paid.",
  },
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
                <p className="text-[14px] text-[#6e6e73] font-sans leading-[1.4]">Invoices replaced with live payment links</p>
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

        <div className="flex flex-col gap-[16px] mt-[24px]">
          <UL>
            <LI>I designed and built Tachy from scratch, starting in February 2026.</LI>
            <LI>Instead of a PDF invoice, the client gets one link where they can see what&apos;s been paid, what&apos;s due and what&apos;s still locked, and pay right there.</LI>
            <LI>Each client gets a simple payment health rating based on how they&apos;ve actually paid you.</LI>
            <LI>55 freelancers have signed up so far.</LI>
          </UL>
          <dl className="flex flex-wrap gap-x-[32px] gap-y-[8px] text-[14px] leading-[1.5] font-sans">
            <div className="flex flex-col gap-[2px]">
              <dt className="text-[#6e6e73]">Team</dt>
              <dd className="text-foreground">Kevin and Solomon (co-founder)</dd>
            </div>
            <div className="flex flex-col gap-[2px]">
              <dt className="text-[#6e6e73]">Timeline</dt>
              <dd className="text-foreground">February 2026 to now</dd>
            </div>
          </dl>
        </div>

        <H2>The problem</H2>
        <P>
          Most freelancers know this feeling. You&apos;ve finished the work, the client is happy, and you send the
          invoice. Then nothing happens. A week goes by, then two, and you start wondering whether it&apos;s too early to
          say something.
        </P>
        <P>
          When you finally write the follow-up, it takes far longer than it should. You rewrite it a few times to make
          sure it sounds friendly and not pushy. You add an emoji to soften it, take it out because it feels
          unprofessional, then put it back. Asking for money you&apos;ve already earned shouldn&apos;t feel this
          awkward, but for a lot of freelancers it does.
        </P>
        <P>
          The real problem is that, without meaning to, the freelancer has become <Strong>the collections
          department</Strong>. Big companies don&apos;t have this problem. Your phone provider never sends you a nervous
          message. It sends an automatic reminder with a due date, and because it&apos;s automatic, nobody takes it
          personally. Freelancers don&apos;t have anything like that, so every reminder feels personal. Tachy is my
          attempt to give them that system.
        </P>

        <H2>Who it&apos;s for</H2>
        <P>
          Tachy is for solo freelancers and small studios. They usually have a handful of clients and nobody looking
          after their accounts: photographers, designers, writers and social media managers, for example.
        </P>
        <P>
          These people don&apos;t want accounting software, and most of them would never open it. What they want is a
          clear answer to a simple question: who owes me money, and when am I going to get it? Everything in Tachy is
          built around answering that quickly.
        </P>

        <H2>Key decisions</H2>
        <P>
          <Strong>A link instead of a PDF.</Strong> A PDF invoice gets downloaded, filed away and forgotten. A link
          stays live, so the client can always see where things stand and pay on the same page without hunting for bank
          details. The freelancer can also see when the client has opened it, which takes the guesswork out of knowing
          when to follow up.
        </P>
        <P>
          <Strong>Overdue invoices get their own space.</Strong> When overdue invoices sit in the same list as pending
          ones, the ones that actually need attention get buried. Giving them their own tab means the first thing a
          freelancer sees is what needs action today, not everything at once.
        </P>
        <P>
          <Strong>&ldquo;Payment health&rdquo; instead of &ldquo;trust score&rdquo;.</Strong> The early name for this
          feature was trust score, but it sounded like I was judging people, almost like a credit check. Payment health
          simply describes how a client has paid you before. A client who usually pays within 7 days is Excellent,
          within 30 days is Average, and anything longer is a Slow payer. It&apos;s plain, fair and easy to understand
          at a glance.
        </P>
        <P>
          <Strong>Milestones that unlock as the work happens.</Strong> Bigger projects rarely get paid in one go, and
          waiting until the very end puts all the risk on the freelancer. Splitting the work into milestones lets the
          client pay for what&apos;s been delivered and see what&apos;s coming next, so the freelancer is never too far
          out of pocket.
        </P>

          <H2>The screens</H2>
          <P>This is the live Tachy interface with sample data, not screenshots, so feel free to click around.</P>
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
        <H2>How it changed</H2>
        <P>
          <Strong>From predicting behaviour to describing it.</Strong> Early on, I wanted Tachy to predict which clients
          were likely to pay late. As I dug in, it became clear that doing this properly needs a lot of hard data, and
          storing that kind of information about people raised questions I wasn&apos;t comfortable with. I scaled the
          idea down to something more honest and more useful: a simple record of how each client has paid you so far.
        </P>
        <P>
          <Strong>Only promising what&apos;s built.</Strong> The first version of the landing page described features
          that didn&apos;t exist yet. Rather than labelling them &ldquo;coming soon&rdquo;, I took them off entirely.
          I&apos;d rather the product do a few things well than promise things it can&apos;t do yet. Everything on the
          page today works.
        </P>
        <P>
          <Strong>Simpler words throughout.</Strong> A lot of the early wording sounded like finance software, which
          isn&apos;t who Tachy is for. I rewrote labels and ratings in the plain language freelancers actually use, so
          nobody has to stop and work out what something means.
        </P>

        <H2>Edge cases</H2>
        <P>
          <Strong>The client hasn&apos;t opened the link.</Strong> Every invoice shows whether it has been viewed, and
          if it hasn&apos;t, it simply says so. The freelancer isn&apos;t left guessing whether a payment is late or
          whether the client just hasn&apos;t seen the invoice yet, and they can follow up accordingly.
        </P>
        <P>
          <Strong>A client with no payment history.</Strong> A brand new client hasn&apos;t paid you yet, so there&apos;s
          nothing fair to base a rating on. Instead of guessing, Tachy marks them as a New Client, and once invoices go
          out but nothing has been paid, they show as Pending Payment. A real rating only appears once there&apos;s real
          history behind it.
        </P>
        <P>
          <Strong>Clients paying in different currencies.</Strong> Freelancers often work with clients in more than one
          country. Tachy never quietly converts between currencies, because a made-up exchange rate would make the totals
          look more precise than they are. Money is counted in the currency it was actually invoiced in.
        </P>

        <H2>What I learned</H2>
        <P>
          When I started, I assumed late payments hurt freelancers everywhere in the same way. Talking to freelancers
          showed me that the problem looks very different depending on where you are and who your clients are. In some
          markets, chasing payments is a mild annoyance. In others, it&apos;s a constant source of stress that affects
          whether freelancers can pay their own bills. That changed where I&apos;ve chosen to focus.
        </P>
        <P>
          The other big lesson was about how people actually get paid. I&apos;d built around one payment setup per
          region, but freelancers already use a mix of methods, and a tool that ignores that won&apos;t fit into their
          lives. So Tachy&apos;s payments are moving beyond the providers I started with, towards something that works
          with how freelancers already get paid.
        </P>
        <P>
          Tachy is still young, and the most useful thing I&apos;ve learned so far is to listen closely before building
          more.
        </P>

        <H2>Try Tachy</H2>
        <P>
          Tachy is live, and your first client is free.{" "}
          <A href="https://usetachy.com" underline>Try Tachy</A>
        </P>
        </div>
      </article>
    </FadeIn>
    </ReadingLayout>
  );
}
