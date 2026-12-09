"use client";

import { memo, useRef, useState } from "react";
import type { DemoKind } from "@/lib/content";

const card: React.CSSProperties = {
  display: "flex", alignItems: "center", gap: 28, background: "#fff",
  padding: "14px 16px 14px 20px", borderRadius: 16,
  boxShadow: "0 1px 2px rgba(0,0,0,.06), 0 8px 24px rgba(0,0,0,.05)",
};
const knobShadow = "0 1px 3px rgba(0,0,0,.2)";
const Check = ({ color = "#1d1d1f", size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ animation: "pop .4s cubic-bezier(.3,1.6,.5,1) both" }}><path d="M5 12l5 5 9-10" /></svg>
);

function Row({ dark }: { dark: boolean }) {
  return (
    <div style={{ height: 48, borderRadius: 12, background: "#fff", display: "flex", alignItems: "center", gap: 10, padding: "0 12px", boxShadow: "0 1px 2px rgba(0,0,0,.05)", flex: "none" }}>
      <div style={{ width: 24, height: 24, borderRadius: "50%", background: dark ? "#1d1d1f" : "#d2d2d7" }} />
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5 }}>
        <div style={{ height: 6, width: "70%", borderRadius: 3, background: "#c7c7cc" }} />
        <div style={{ height: 6, width: "45%", borderRadius: 3, background: "#e5e5ea" }} />
      </div>
    </div>
  );
}

/** A 400x280 interaction. `live` makes it playable; otherwise it loops on its own. */
function Demo({ kind, live = false }: { kind: DemoKind; live?: boolean }) {
  const [on, setOn] = useState(false);
  const [done, setDone] = useState(false);
  const [v, setV] = useState(0.6);
  const [undone, setUndone] = useState(false);
  const [c, setC] = useState(1);
  const [f, setF] = useState(0);
  const drag = useRef(false);

  const setFromEvent = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    if (!r.width) return;
    setV(Math.max(0.05, Math.min(1, (e.clientX - r.left) / r.width)));
  };

  let body: React.ReactNode = null;

  if (kind === "toggle") {
    body = live ? (
      <button className="btn-reset" role="switch" aria-checked={on} onClick={() => setOn(!on)} style={card}>
        <span style={{ fontSize: 14, fontWeight: 500, minWidth: 122 }}>{on ? "Milestone released" : "Release milestone"}</span>
        <span style={{ display: "block", width: 52, height: 30, borderRadius: 999, padding: 2, background: on ? "#1d1d1f" : "#d2d2d7", transition: "background .35s ease" }}>
          <span style={{ display: "block", width: 26, height: 26, borderRadius: "50%", background: "#fff", boxShadow: knobShadow, transition: "transform .45s cubic-bezier(.3,1.5,.5,1)", transform: `translateX(${on ? 22 : 0}px)` }} />
        </span>
      </button>
    ) : (
      <div style={card}>
        <span style={{ fontSize: 14, fontWeight: 500 }}>Release milestone</span>
        <div style={{ width: 52, height: 30, borderRadius: 999, padding: 2, background: "#d2d2d7", animation: "tr 3.2s ease-in-out infinite" }}>
          <div style={{ width: 26, height: 26, borderRadius: "50%", background: "#fff", boxShadow: knobShadow, animation: "kn 3.2s cubic-bezier(.3,1.4,.5,1) infinite" }} />
        </div>
      </div>
    );
  }

  if (kind === "dots") {
    const dots = (s: number) => [0, 0.15, 0.3].map((d) => (
      <span key={d} style={{ display: "block", width: s, height: s, borderRadius: "50%", background: "#1d1d1f", animation: `dot 1.2s ease-in-out ${d}s infinite` }} />
    ));
    body = live ? (
      <button className="btn-reset" onClick={() => setDone(!done)} aria-label="Toggle agent state" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, minWidth: 140, height: 44, padding: "0 18px", borderRadius: 999, background: "#fff", boxShadow: card.boxShadow }}>
        {done ? <><Check /><span style={{ fontSize: 14, fontWeight: 500 }}>Done</span></> : <><span style={{ display: "flex", gap: 6 }}>{dots(7)}</span><span style={{ fontSize: 14, fontWeight: 500 }}>Thinking</span></>}
      </button>
    ) : <div style={{ display: "flex", gap: 8 }}>{dots(9)}</div>;
  }

  if (kind === "bar") {
    const thumb = <div style={{ position: "absolute", right: -11, top: -8, width: 22, height: 22, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.2), 0 4px 12px rgba(0,0,0,.08)" }} />;
    body = live ? (
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18 }}>
        <span style={{ fontSize: 22, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>£{Math.round(v * 1000)} a week</span>
        <div
          role="slider" aria-label="Weekly spend limit" aria-valuemin={50} aria-valuemax={1000} aria-valuenow={Math.round(v * 1000)} tabIndex={0}
          onKeyDown={(e) => { if (e.key === "ArrowRight") setV(Math.min(1, v + 0.05)); if (e.key === "ArrowLeft") setV(Math.max(0.05, v - 0.05)); }}
          onPointerDown={(e) => { e.stopPropagation(); drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); setFromEvent(e); }}
          onPointerMove={(e) => { if (drag.current) setFromEvent(e); }}
          onPointerUp={(e) => { e.stopPropagation(); drag.current = false; }}
          style={{ width: 220, padding: "16px 0", cursor: "pointer", touchAction: "none" }}
        >
          <div style={{ width: "100%", height: 6, borderRadius: 999, background: "#e5e5ea" }}>
            <div style={{ height: 6, borderRadius: 999, background: "#1d1d1f", position: "relative", width: `${Math.round(v * 100)}%` }}>{thumb}</div>
          </div>
        </div>
      </div>
    ) : (
      <div style={{ width: 200, height: 6, borderRadius: 999, background: "#e5e5ea", position: "relative" }}>
        <div style={{ height: 6, borderRadius: 999, background: "#1d1d1f", position: "relative", animation: "fill 2.4s cubic-bezier(.6,0,.2,1) infinite alternate" }}>{thumb}</div>
      </div>
    );
  }

  if (kind === "ring") {
    const ring = (once: boolean) => (
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" style={{ transform: "rotate(-90deg)" }}>
        <circle cx="20" cy="20" r="18" fill="none" stroke="#48484a" strokeWidth="3" />
        <circle cx="20" cy="20" r="18" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeDasharray="113" style={{ animation: `ring 5s linear ${once ? "forwards" : "infinite"}` }} />
      </svg>
    );
    const pill: React.CSSProperties = { display: "flex", alignItems: "center", gap: 12, background: "#1d1d1f", color: "#fff", padding: "8px 18px 8px 8px", borderRadius: 999 };
    body = live ? (
      <button className="btn-reset" onClick={() => setUndone(!undone)} style={{ ...pill, minWidth: 96 }}>
        {undone ? <><span style={{ width: 40, height: 40, display: "flex", alignItems: "center", justifyContent: "center" }}><Check color="#fff" size={18} /></span><span style={{ fontSize: 14, fontWeight: 500 }}>Undone</span></> : <>{ring(true)}<span style={{ fontSize: 14, fontWeight: 500 }}>Undo</span></>}
      </button>
    ) : <div style={pill}>{ring(false)}<span style={{ fontSize: 14, fontWeight: 500 }}>Undo</span></div>;
  }

  if (kind === "steps") {
    const items = [0, 1, 2, 3];
    body = live ? (
      <button className="btn-reset" onClick={() => setC((c + 1) % 4)} aria-label="Pay next milestone" style={{ display: "flex", alignItems: "center", padding: 16 }}>
        {items.map((i) => (
          <span key={i} style={{ display: "flex", alignItems: "center" }}>
            {i > 0 && <span style={{ display: "block", width: 44, height: 2, background: i <= c ? "#1d1d1f" : "#d2d2d7", transition: "background .5s ease" }} />}
            <span style={{ display: "block", width: 14, height: 14, borderRadius: "50%", background: i <= c ? "#1d1d1f" : "#d2d2d7", transform: `scale(${i === c ? 1.25 : 1})`, transition: "background .4s ease .1s, transform .4s cubic-bezier(.3,1.6,.5,1) .1s" }} />
          </span>
        ))}
      </button>
    ) : (
      <div style={{ display: "flex", alignItems: "center" }}>
        {items.map((i) => (
          <span key={i} style={{ display: "flex", alignItems: "center" }}>
            {i > 0 && <span style={{ display: "block", width: 44, height: 2, background: "#d2d2d7" }} />}
            <span style={{ display: "block", width: 14, height: 14, borderRadius: "50%", background: "#d2d2d7", animation: `step 4s ease ${i * 0.6}s infinite` }} />
          </span>
        ))}
      </div>
    );
  }

  if (kind === "feed") {
    const rows = [true, false, false, true, false].map((d, i) => <Row key={i} dark={d} />);
    body = live ? (
      <button className="btn-reset" onClick={() => setF((f + 1) % 3)} aria-label="Show next item" style={{ display: "block", width: 220, height: 104, overflow: "hidden" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, transition: "transform .7s cubic-bezier(.65,0,.35,1)", transform: `translateY(-${f * 56}px)` }}>{rows}</div>
      </button>
    ) : (
      <div style={{ width: 220, height: 104, overflow: "hidden" }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, animation: "feed 6s cubic-bezier(.6,0,.2,1) infinite" }}>{rows}</div>
      </div>
    );
  }

  return (
    <div style={{ width: 400, height: 280, display: "flex", alignItems: "center", justifyContent: "center", color: "#1d1d1f" }}>
      {body}
    </div>
  );
}

export default memo(Demo);
