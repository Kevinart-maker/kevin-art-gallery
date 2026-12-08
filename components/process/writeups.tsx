import type { Section } from "./Chapters";
import { ChapterFigure, CompareFigure } from "./Figures";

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

// Write-ups by slug. Copy the shape of payment-approval for the next one.
export const writeups: Record<string, Writeup> = {
  "payment-approval": {
    sections: [
      { id: "problem", label: "The problem" },
      { id: "who", label: "Who it's for" },
      { id: "decisions", label: "The decisions" },
      { id: "switch", label: "A switch, not a button" },
      { id: "label", label: "The label changes on release" },
      { id: "overshoot", label: "A little overshoot" },
      { id: "small", label: "Small screens" },
      { id: "details", label: "The details" },
    ],
    body: (
      <>
        <S><H id="problem">The problem</H><P>Agents can move money now. But nobody wants a payment going out without saying yes first. The ask has to be clear, quick, and impossible to trigger by accident.</P></S>
        <S><H id="who">Who it&apos;s for</H><P>Freelancers who let an agent handle milestone payments in Tachy. They want control without babysitting every invoice.</P></S>
        <S><H id="decisions">The decisions</H><P>One flip lasts 1.6 seconds. Play it, scrub it, or flip the switch yourself.</P></S>
        <ChapterFigure />
        <S><H id="switch">A switch, not a button</H><P>A button feels like a one-off. A switch shows a state you can see later and flip back.</P></S>
        <S><H id="label">The label changes on release</H><P>The words only change once the knob rests, so the text confirms what the motion already showed.</P></S>
        <S><H id="overshoot">A little overshoot</H><P>Same switch, same timing. The only difference is the spring. Slow it down and watch the right one go past the end.</P></S>
        <CompareFigure />
        <S><H id="small">Small screens</H><P>At 320px the label shortens and the switch keeps its full 44px touch area.</P></S>
        <section style={{ marginTop: 48, paddingBottom: 96 }}>
          <H id="details">The details</H>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: 1, background: "#e5e5ea", border: "1px solid #e5e5ea", borderRadius: 14, overflow: "hidden" }}>
            <Stat v="1.6s" l="Full flip" /><Stat v="3px" l="Overshoot" /><Stat v="44px" l="Touch target" /><Stat v="320px" l="Smallest screen" />
          </div>
        </section>
      </>
    ),
  },
};
