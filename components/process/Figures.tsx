"use client";

import { useRef } from "react";
import { useTimeline } from "./useTimeline";
import { PlayButton, Scrubber, Speeds, knobStyle, trackStyle } from "./Controls";

const ease = (x: number) => 1 - Math.pow(1 - x, 3);
const clamp = (x: number) => Math.max(0, Math.min(1, x));

const frame: React.CSSProperties = { background: "#f5f5f7", border: "1px solid #ececef", borderRadius: 16, overflow: "hidden" };
const caption: React.CSSProperties = { marginTop: 12, fontSize: 13, lineHeight: 1.5, color: "#6e6e73", textAlign: "center" };

const chapters = [
  { title: "Press", start: 0, len: 0.2 },
  { title: "Travel", start: 0.2, len: 0.35 },
  { title: "Overshoot", start: 0.55, len: 0.2 },
  { title: "Settle", start: 0.75, len: 0.25 },
];

/** Fig. 1: the switch split into chapters. Plays like a video, and you can tap or drag the switch. */
export function ChapterFigure() {
  const tl = useTimeline(1600, 0.4);
  const drag = useRef({ on: false, moved: false, x0: 0, t0: 0 });
  const t = tl.t;

  let ci = 0; chapters.forEach((c, i) => { if (t >= c.start) ci = i; });
  let x = 0, sx = 1, c = 0, lab = 0;
  if (t < 0.2) { const u = t / 0.2; sx = 1 + 0.18 * u; c = 0.08 * u; }
  else if (t < 0.55) { const u = (t - 0.2) / 0.35; x = 25 * ease(u); sx = 1.18 - 0.1 * u; c = 0.08 + 0.92 * u; }
  else if (t < 0.75) { const u = (t - 0.55) / 0.2; x = 25 - 3 * ease(u); sx = 1.08 - 0.08 * u; c = 1; }
  else { const u = (t - 0.75) / 0.25; x = 22; c = 1; lab = ease(u); }

  return (
    <figure style={{ margin: "28px 0 0" }}>
      <div style={frame}>
        <div style={{ height: 280, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 32, background: "#fff", padding: "18px 20px 18px 24px", borderRadius: 20, boxShadow: "0 1px 2px rgba(0,0,0,.06), 0 12px 32px rgba(0,0,0,.06)" }}>
            <span style={{ position: "relative", display: "block", width: 172, height: 22, fontSize: 18, fontWeight: 500 }}>
              <span style={{ position: "absolute", left: 0, top: 0, whiteSpace: "nowrap", opacity: 1 - lab, transform: `translateY(${-6 * lab}px)` }}>Release milestone</span>
              <span style={{ position: "absolute", left: 0, top: 0, whiteSpace: "nowrap", opacity: lab, transform: `translateY(${6 * (1 - lab)}px)` }}>Milestone released</span>
            </span>
            <button
              role="switch" aria-checked={t >= 0.5} aria-label="Release milestone"
              onPointerDown={(e) => { drag.current = { on: true, moved: false, x0: e.clientX, t0: tl.getT() }; tl.setDragging(true); e.currentTarget.setPointerCapture(e.pointerId); }}
              onPointerMove={(e) => {
                const d = drag.current; if (!d.on) return;
                const dx = e.clientX - d.x0;
                if (Math.abs(dx) > 4) d.moved = true;
                if (d.moved) tl.scrubTo(d.t0 + dx / 70);
              }}
              onPointerUp={() => {
                const d = drag.current; if (!d.on) return;
                d.on = false; tl.setDragging(false);
                if (!d.moved) { tl.scrubTo(d.t0); tl.flip(); } else tl.release();
              }}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tl.flip(); } }}
              style={trackStyle(c)}
            >
              <span style={knobStyle(x, sx)} />
            </button>
          </div>
        </div>
        <div style={{ padding: "0 20px 16px" }}>
          <Scrubber tl={tl} chapters={chapters} label="Animation timeline" />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginTop: 2 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <PlayButton tl={tl} />
              <span style={{ fontSize: 12, color: "#6e6e73", fontVariantNumeric: "tabular-nums" }}>{(t * 1.6).toFixed(2)}s / 1.60s</span>
              <span style={{ fontSize: 13, fontWeight: 500 }}>{chapters[ci].title}</span>
            </div>
            <Speeds tl={tl} />
          </div>
        </div>
      </div>
      <figcaption style={caption}>Fig. 1 · Press, travel, overshoot, settle. Tap or drag the switch.</figcaption>
    </figure>
  );
}

/** Fig. 2: no overshoot vs spring, driven by the same timeline. */
export function CompareFigure() {
  const tl = useTimeline(1600, 0.5);
  const k = clamp(tl.t / 0.8);
  const xa = 22 * ease(k);
  const xb = k === 0 ? 0 : 22 * (1 - Math.exp(-5 * k) * Math.cos(9 * k));
  const c = clamp(k * 1.2);
  const Switch = ({ x, label }: { x: number; label: string }) => (
    <button role="switch" aria-checked={tl.t >= 0.5} aria-label={label} onClick={tl.flip} style={trackStyle(c)}><span style={knobStyle(x)} /></button>
  );
  return (
    <figure style={{ margin: "28px 0 0" }}>
      <div style={{ ...frame, padding: "40px 20px 16px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <Switch x={xa} label="No overshoot switch" />
            <span style={{ fontSize: 13, color: "#6e6e73" }}>No overshoot</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <Switch x={xb} label="Spring switch" />
            <span style={{ fontSize: 13, fontWeight: 500 }}>Spring</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 36 }}>
          <PlayButton tl={tl} />
          <Scrubber tl={tl} label="Comparison timeline" />
          <Speeds tl={tl} />
        </div>
      </div>
      <figcaption style={caption}>Fig. 2 · Tap either switch, or drag the bar. Try 0.25×.</figcaption>
    </figure>
  );
}
