import type { Section } from "./Chapters";
import { BadgeFigure, LimitsFigure } from "../passport/Figures";

const H = ({ id, children }: { id: string; children: React.ReactNode }) => (
  <h2 id={id} style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 400, color: "#6e6e73", scrollMarginTop: 72 }}>{children}</h2>
);
const P = ({ children }: { children: React.ReactNode }) => (
  <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65 }}>{children}</p>
);
const S = ({ children }: { children: React.ReactNode }) => <section style={{ marginTop: 48 }}>{children}</section>;

const Stat = ({ v, l }: { v: string; l: string }) => (
  <div style={{ background: "#fff", padding: 18 }}>
    <div style={{ fontSize: 24, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>{v}</div>
    <div style={{ marginTop: 4, fontSize: 13, color: "#6e6e73" }}>{l}</div>
  </div>
);

export type Writeup = { sections: Section[]; body: React.ReactNode };

// Write-ups by slug. Copy the shape of agent-passport for the next one.
export const writeups: Record<string, Writeup> = {
  "agent-passport": {
    sections: [
      { id: "problem", label: "The problem" },
      { id: "idea", label: "The idea" },
      { id: "who", label: "Who it's for" },
      { id: "limits", label: "What gets limited" },
      { id: "interaction", label: "The interaction" },
      { id: "first", label: "Stop at the first problem" },
      { id: "voice", label: "The agent explains itself" },
      { id: "motion", label: "Motion matches the mood" },
      { id: "loader", label: "A loader that breathes" },
      { id: "status", label: "Status lives in one place" },
      { id: "person", label: "The person is a step too" },
      { id: "next", label: "What's next" },
    ],
    body: (
      <>
        <S><H id="problem">The problem</H><P>On your first day at a new job you get a lanyard. It opens the front door and your floor, but not the server room or the finance cupboard. Nobody takes that personally. That&apos;s just how trust works.</P></S>
        <S><P>Most companies run AI agents the other way round. Every agent shares one key that opens everything, and none of them has a name on it. So when something goes wrong, all you know is that someone with a key did it.</P></S>
        <S><H id="idea">The idea</H><P>Give every agent what a new hire gets: a badge with its name, someone responsible for it, a short list of what it&apos;s allowed to do, and an end date.</P></S>
        <BadgeFigure />
        <S><P>Where the comparison breaks is the interesting part. A person does maybe fifty things a day and can&apos;t be copied. An agent can do thousands a minute, and anything that knows its name can pretend to be it. So agents need more checking than people, not less.</P></S>
        <S><H id="who">Who it&apos;s for</H><P>Developers with a handful of agents about to go live. They aren&apos;t security experts. They just don&apos;t want to be the person whose agent did something stupid. The moment that hurts most is when an agent gets stopped and nobody can tell why, so that&apos;s the moment this piece designs for.</P></S>
        <S><H id="limits">What gets limited</H><P>Limits should read like a sentence, not a config file.</P></S>
        <LimitsFigure />
        <S><P>You can also limit how often it acts, which hours it works, which tools it can use, where it can send data, and whether it can hand work to another agent. Two rules sit on top: agents start with nothing, and an agent can never do more than the person who owns it.</P></S>
        <S><H id="interaction">The interaction</H><P>A fictional car rental company has a penalties agent that matches parking fines to bookings and charges the renter. The piece at the top plays three of its days. A £90 fine passes, but today&apos;s limit gets flagged amber because it&apos;s nearly used up. A £1,200 damage claim reaches past the agent&apos;s job, so it stops and waits for a person. And a normal £90 fine gets blocked because it would take the day over £600.</P></S>
        <S><H id="first">Stop at the first problem</H><P>Everything after the failed check fades to &quot;not reached&quot;, so you can see exactly which rule stopped the agent.</P></S>
        <S><H id="voice">The agent explains itself</H><P>A block is one plain sentence in the agent&apos;s own voice, like a colleague asking for sign-off. It isn&apos;t an error code.</P></S>
        <S><H id="motion">Motion matches the mood</H><P>A block shakes the card like a head saying no, with a buzz on phones that can. A clean run settles softly and the line fills in green. Steps grow into place, and each check takes a slightly different amount of time, because a signature check and a budget lookup aren&apos;t the same job.</P></S>
        <S><H id="loader">A loader that breathes</H><P>Inspired by Siri. Each dot grows and shrinks at its own pace while the ring drifts at an uneven speed, so it never quite repeats.</P></S>
        <S><H id="status">Status lives in one place</H><P>The pill at the top of the card moves from Checking to All clear, Blocked or Needs you. The words morph letter by letter, and green, red and amber always come with an icon, so colour is never the only signal.</P></S>
        <S><H id="person">The person is a step too</H><P>&quot;Waiting on you&quot; sits in the timeline like any other step, and your decision stays in the history.</P></S>
        <section style={{ marginTop: 48, paddingBottom: 96 }}>
          <H id="next">What&apos;s next</H>
          <P>I want to show what happens when one agent hands work to another.</P>
        </section>
      </>
    ),
  },
};
