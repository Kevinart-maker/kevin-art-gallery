"use client";

import { useEffect, useRef, useState } from "react";

export type Stat = { value: string; label: string };

/** Splits "£640" / "4 days" / "Same day" into prefix, number and suffix so the number can count up. */
function parse(v: string) {
  const m = v.match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/);
  return m ? { pre: m[1], num: parseFloat(m[2]), post: m[3] } : null;
}

function CountUp({ value, run }: { value: string; run: number }) {
  const p = parse(value);
  const [n, setN] = useState(p ? 0 : 1);
  useEffect(() => {
    if (!p) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(p.num); return; }
    let raf = 0; const start = performance.now(), dur = 900;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      setN(Math.round(p.num * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    setN(0); raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run, value]);
  if (!p) return <span key={run} style={{ display: "inline-block", animation: "fadein .6s ease both" }}>{value}</span>;
  return <span style={{ fontVariantNumeric: "tabular-nums" }}>{p.pre}{n}{p.post}</span>;
}

/** Stats that slide by on their own, count up as they arrive, and can be swiped. */
export default function NumbersCarousel({ stats, interval = 2800 }: { stats: Stat[]; interval?: number }) {
  const [i, setI] = useState(0);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dragX, setDragX] = useState(0);
  const drag = useRef<{ x: number; w: number } | null>(null);
  const n = stats.length;

  const go = (to: number) => { setI(((to % n) + n) % n); setRun((r) => r + 1); };

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go(i + 1), interval);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, paused, interval]);

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      style={{ margin: "8px 0 16px", userSelect: "none" }}
    >
      <div
        aria-roledescription="carousel"
        aria-label="Tachy in numbers"
        onPointerDown={(e) => { drag.current = { x: e.clientX, w: e.currentTarget.clientWidth }; setPaused(true); e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={(e) => { if (drag.current) setDragX(e.clientX - drag.current.x); }}
        onPointerUp={(e) => {
          const d = drag.current; drag.current = null; if (!d) return;
          const dx = e.clientX - d.x; setDragX(0); setPaused(false);
          if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
        }}
        onPointerCancel={() => { drag.current = null; setDragX(0); setPaused(false); }}
        style={{ overflow: "hidden", touchAction: "pan-y", cursor: "grab" }}
      >
        <div style={{ display: "flex", transform: `translateX(calc(${-i * 100}% + ${dragX}px))`, transition: drag.current ? "none" : "transform .7s cubic-bezier(.65,0,.35,1)" }}>
          {stats.map((s, k) => (
            <div key={s.label} role="group" aria-roledescription="slide" aria-label={`${k + 1} of ${n}`} aria-hidden={k !== i} style={{ flex: "0 0 100%", padding: "8px 0" }}>
              <div style={{ fontSize: 40, lineHeight: 1.1, fontWeight: 600, letterSpacing: "-0.02em", color: "#1d1d1f" }}>
                {k === i ? <CountUp value={s.value} run={run} /> : s.value}
              </div>
              <div style={{ marginTop: 6, fontSize: 15, color: "#6e6e73" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", gap: 2, marginTop: 14, marginLeft: -8 }}>
        {stats.map((s, k) => (
          <button key={s.label} onClick={() => go(k)} aria-label={`Show ${s.label}`} aria-current={k === i} style={{ border: "none", background: "transparent", padding: 8, cursor: "pointer" }}>
            <span style={{ display: "block", width: 5, height: 5, borderRadius: "50%", background: k === i ? "#1d1d1f" : "#d2d2d7", transition: "background .3s ease" }} />
          </button>
        ))}
      </div>
    </div>
  );
}
