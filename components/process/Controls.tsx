"use client";

import { useRef } from "react";
import type { Timeline } from "./useTimeline";

export const PlayButton = ({ tl }: { tl: Timeline }) => (
  <button onClick={tl.togglePlay} aria-label={tl.playing ? "Pause" : "Play"} style={{ flex: "none", width: 34, height: 34, border: "none", borderRadius: "50%", background: "#1d1d1f", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
    {tl.playing
      ? <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1" width="3" height="10" rx="1" fill="#fff" /><rect x="7" y="1" width="3" height="10" rx="1" fill="#fff" /></svg>
      : <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z" fill="#fff" /></svg>}
  </button>
);

export const Speeds = ({ tl }: { tl: Timeline }) => (
  <div style={{ flex: "none", display: "flex", gap: 2, background: "#fff", padding: 3, borderRadius: 999 }}>
    {[0.25, 0.5, 1].map((v) => (
      <button key={v} onClick={() => tl.setSpeed(v)} aria-pressed={tl.speed === v}
        style={{ border: "none", height: 28, padding: "0 10px", borderRadius: 999, fontSize: 12, fontVariantNumeric: "tabular-nums", cursor: "pointer", background: tl.speed === v ? "#1d1d1f" : "transparent", color: tl.speed === v ? "#fff" : "#636366" }}>
        {v}×
      </button>
    ))}
  </div>
);

/** Scrub bar. Pass `chapters` (lengths summing to 1) to split it like YouTube chapters. */
export function Scrubber({ tl, chapters, label }: { tl: Timeline; chapters?: { start: number; len: number }[]; label: string }) {
  const dragging = useRef(false);
  const fromX = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return r.width ? (e.clientX - r.left) / r.width : 0;
  };
  const segs = chapters ?? [{ start: 0, len: 1 }];
  const t = tl.t;
  return (
    <div
      className="scrub" role="slider" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(t * 100)} tabIndex={0}
      onKeyDown={(e) => { if (e.key === "ArrowRight") tl.scrubTo(t + 0.05); if (e.key === "ArrowLeft") tl.scrubTo(t - 0.05); }}
      onPointerDown={(e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); tl.scrubTo(fromX(e)); }}
      onPointerMove={(e) => { if (dragging.current) tl.scrubTo(fromX(e)); }}
      onPointerUp={() => { dragging.current = false; }}
      style={{ position: "relative", flex: 1, padding: "12px 0", cursor: "pointer", touchAction: "none" }}
    >
      <div style={{ display: "flex", gap: 3, alignItems: "center" }}>
        {segs.map((s, i) => (
          <div key={i} className="seg" style={{ position: "relative", height: 4, borderRadius: 2, background: "#d2d2d7", overflow: "hidden", flex: `${s.len} 1 0` }}>
            <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, background: "#1d1d1f", width: `${Math.max(0, Math.min(1, (t - s.start) / s.len)) * 100}%` }} />
          </div>
        ))}
      </div>
      <div className="head" style={{ position: "absolute", top: "50%", left: `${t * 100}%`, width: 14, height: 14, borderRadius: "50%", background: "#1d1d1f", boxShadow: "0 0 0 3px #f5f5f7", transform: "translate(-50%,-50%)" }} />
    </div>
  );
}

const mix = (c: number) => {
  const a = [210, 210, 215], b = [29, 29, 31];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * c)).join(",")})`;
};
export const trackStyle = (c: number): React.CSSProperties => ({
  all: "unset", boxSizing: "border-box", display: "block", width: 78, height: 46, borderRadius: 999, padding: 3, cursor: "pointer", touchAction: "none", background: mix(c),
});
export const knobStyle = (x: number, sx = 1): React.CSSProperties => ({
  display: "block", width: 40, height: 40, borderRadius: 999, background: "#fff", boxShadow: "0 1px 4px rgba(0,0,0,.22)", pointerEvents: "none",
  transformOrigin: "left center", transform: `translateX(${(x * 1.5).toFixed(2)}px) scaleX(${sx.toFixed(3)})`,
});
