"use client";

import { useState } from "react";
import s from "./Passport.module.css";
import { Morph } from "./Pill";

const frame: React.CSSProperties = { background: "#f5f5f7", border: "1px solid #ececef", borderRadius: 16, padding: "24px 18px" };
const caption: React.CSSProperties = { marginTop: 12, fontSize: 13, lineHeight: 1.5, color: "#6e6e73", textAlign: "center" };
const Svg = ({ children }: { children: React.ReactNode }) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none", color: "#6e6e73" }}>{children}</svg>
);

const BADGE = {
  p: { name: "Ada Mensah", role: "Finance assistant", can: "Opens floors 2 and 3", owner: "Reports to Sam", ends: "Contract ends in 6 months", log: "Signs in at the front desk" },
  a: { name: "penalties-agent", role: "Charges parking fines", can: "Can charge up to £150 at a time", owner: "Owned by the ops team", ends: "Expires in 6 days", log: "Signs and logs everything it does" },
};
const ROWS: { k: "can" | "owner" | "ends" | "log"; icon: React.ReactNode }[] = [
  { k: "can", icon: <Svg><circle cx="8" cy="15" r="4" /><path d="M11 12l9-9M16 7l3 3" /></Svg> },
  { k: "owner", icon: <Svg><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2.2.7 3.5 2.8 3.5 5.7" /></Svg> },
  { k: "ends", icon: <Svg><path d="M6 2h12M6 22h12M7 2v4l5 6 5-6V2M7 22v-4l5-6 5 6v4" /></Svg> },
  { k: "log", icon: <Svg><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></Svg> },
];

/** Same badge, person or agent. Every line morphs when you flip it. */
export function BadgeFigure() {
  const [m, setM] = useState<"p" | "a">("p");
  const [n, setN] = useState(0);
  const d = BADGE[m];
  const pick = (v: "p" | "a") => { if (v !== m) { setM(v); setN(n + 1); } };
  return (
    <figure className={s.root} style={{ margin: "28px 0 0" }}>
      <div style={frame}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 18 }}>
          <div className={s.seg} role="group" aria-label="Show the badge for">
            <button aria-pressed={m === "p"} onClick={() => pick("p")}>A person</button>
            <button aria-pressed={m === "a"} onClick={() => pick("a")}>An agent</button>
          </div>
        </div>
        <div className={s.card} style={{ maxWidth: 400, margin: "0 auto", padding: 18, animation: n ? `badgeflip${n % 2} .6s cubic-bezier(.2,1.2,.4,1)` : undefined }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, paddingBottom: 14, borderBottom: "1px solid #e5e5ea", marginBottom: 4 }}>
            {m === "a"
              ? <span className={s.av} style={{ width: 44, height: 44, animation: "pop .45s cubic-bezier(.2,1.6,.4,1)" }} />
              : <span style={{ width: 44, height: 44, borderRadius: "50%", background: "#f5f5f7", display: "grid", placeItems: "center", flex: "none" }}><Svg><circle cx="12" cy="8" r="4" /><path d="M4.5 21c0-4.1 3.4-7 7.5-7s7.5 2.9 7.5 7" /></Svg></span>}
            <div style={{ display: "grid", justifyItems: "start", gap: 2 }}>
              <span style={{ fontSize: 16, fontWeight: 500 }}><Morph text={d.name} /></span>
              <span style={{ fontSize: 13, color: "#6e6e73" }}><Morph text={d.role} /></span>
            </div>
          </div>
          {ROWS.map((r, i) => (
            <div key={r.k} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", fontSize: 14, borderTop: i ? "1px solid #e5e5ea" : undefined }}>
              {r.icon}<Morph text={d[r.k]} />
            </div>
          ))}
        </div>
      </div>
      <figcaption style={caption}>Fig. 1: Flip between a person and an agent. Same shape, different holder.</figcaption>
    </figure>
  );
}

const ARROWS = (
  <svg width="13" height="13" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: "#86868b" }}>
    <path d="M3 6l2-2 2 2M5 4v8M13 10l-2 2-2-2M11 12V4" />
  </svg>
);

function Pick({ opts, start, risky, onChange }: { opts: string[]; start: number; risky?: string; onChange?: (v: string) => void }) {
  const [i, setI] = useState(start);
  const [b, setB] = useState(0);
  const v = opts[i];
  const isRisk = v === risky;
  return (
    <button
      onClick={() => { const n = (i + 1) % opts.length; setI(n); setB(b + 1); onChange?.(opts[n]); }}
      aria-label={`Change value, now ${v}`}
      style={{
        display: "inline-flex", alignItems: "center", gap: 6, minHeight: 36, padding: "0 10px", margin: "2px 0", borderRadius: 10, cursor: "pointer",
        font: "inherit", fontVariantNumeric: "tabular-nums", verticalAlign: "baseline",
        border: `1px solid ${isRisk ? "rgba(178,80,0,.45)" : "#e5e5ea"}`, background: isRisk ? "rgba(255,159,10,.12)" : "#f5f5f7", color: isRisk ? "#b25000" : "#1d1d1f",
        animation: b ? `pickbump${b % 2} .4s cubic-bezier(.2,1.6,.4,1)` : undefined, transition: "background .2s, border-color .2s, color .2s",
      }}
    >
      {v}{ARROWS}
    </button>
  );
}

/** Limits read as a sentence. Tap the values to change them. */
export function LimitsFigure() {
  const [risk, setRisk] = useState(false);
  return (
    <figure style={{ margin: "28px 0 0" }}>
      <div style={frame}>
        <div style={{ background: "#fff", borderRadius: 16, padding: "20px 22px", fontSize: 19, lineHeight: 1.9, color: "#6e6e73", boxShadow: "0 1px 2px rgba(0,0,0,.05)" }}>
          <span style={{ color: "#1d1d1f", fontWeight: 500 }}>penalties-agent</span> can charge renters up to <Pick opts={["£50", "£150", "£300"]} start={1} /> at a time,
          and up to <Pick opts={["£300", "£600", "£1,000"]} start={1} /> a day. Damage claims{" "}
          <Pick opts={["need a person to say yes", "go through on their own"]} start={0} risky="go through on their own" onChange={(v) => setRisk(v === "go through on their own")} />.
          <div style={{ display: "grid", gridTemplateRows: risk ? "1fr" : "0fr", transition: "grid-template-rows .4s cubic-bezier(.2,1,.3,1)" }}>
            <p style={{ overflow: "hidden", margin: 0, fontSize: 14, lineHeight: 1.5, color: "#b25000", paddingTop: risk ? 12 : 0, transition: "padding .4s" }}>
              Risky. One bad damage claim and the agent charges £1,200 without anyone looking.
            </p>
          </div>
        </div>
      </div>
      <figcaption style={caption}>Fig. 2: Tap the highlighted values to change the limits.</figcaption>
    </figure>
  );
}
