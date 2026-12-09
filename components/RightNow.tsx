"use client";

import { useEffect, useRef, useState } from "react";
import { rightNow } from "@/lib/content";

/**
 * "Right now" list. Hovering a row brings up its photo next to the cursor:
 * it follows with a little lag, tilts with your speed, grows in and fades out.
 * Touch screens and reduced motion just get the plain list.
 */
export default function RightNow() {
  const [hover, setHover] = useState<number | null>(null);
  const [last, setLast] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const m = useRef({ x: 0, y: 0, tx: 0, ty: 0, s: 0.6, st: 0.6, on: false });

  const cur = hover != null ? rightNow[hover] : null;
  const shown = last != null ? rightNow[last] : null;
  const wide = !!shown?.wide;

  useEffect(() => {
    if (cur?.img) setLast(hover);
    m.current.st = cur?.img ? 1 : 0.6;
  }, [hover, cur?.img]);

  useEffect(() => {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || reduce) return;
    let raf = 0, prev = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(48, now - prev); prev = now;
      const M = m.current, k = Math.min(1, dt / 70);
      const nx = M.x + (M.tx - M.x) * k;
      const vx = nx - M.x;
      M.x = nx; M.y += (M.ty - M.y) * k; M.s += (M.st - M.s) * Math.min(1, dt / 110);
      const el = card.current;
      if (el) {
        const tilt = Math.max(-12, Math.min(12, vx * 0.9));
        const w = el.offsetWidth, h = el.offsetHeight;
        el.style.transform = `translate(${(M.x + 28).toFixed(1)}px, ${(M.y - h / 2).toFixed(1)}px) rotate(${tilt.toFixed(2)}deg) scale(${M.s.toFixed(3)})`;
        el.style.opacity = String(Math.max(0, (M.s - 0.6) / 0.4));
        void w;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const move = (e: React.MouseEvent) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const M = m.current;
    M.tx = e.clientX - r.left; M.ty = e.clientY - r.top;
    if (!M.on) { M.x = M.tx; M.y = M.ty; M.on = true; }
  };

  return (
    <div ref={box} className="rnlist" onMouseMove={move} onMouseLeave={() => { setHover(null); m.current.on = false; }} style={{ position: "relative" }}>
      {rightNow.map((r, i) => (
        <div key={r.label} className="rn row" onMouseEnter={() => setHover(i)} style={{ padding: "14px 0", cursor: "default" }}>
          <span className="rl" style={{ fontWeight: 500 }}>{r.label}</span>
          <span style={{ color: "#6e6e73", textAlign: "right" }}>{r.value}</span>
        </div>
      ))}
      <div
        ref={card}
        aria-hidden="true"
        className="rn-card"
        style={{
          position: "absolute", left: 0, top: 0, width: wide ? 300 : 220, height: wide ? 200 : 280, zIndex: 5,
          pointerEvents: "none", borderRadius: 14, overflow: "hidden", background: "#f5f5f7",
          boxShadow: "0 24px 60px rgba(0,0,0,.22)", transformOrigin: "0 50%", opacity: 0,
          transition: "width .35s cubic-bezier(.2,.8,.2,1), height .35s cubic-bezier(.2,.8,.2,1)",
        }}
      >
        {rightNow.map((r, i) => r.img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={r.label} src={r.img} alt="" style={{
            position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover",
            opacity: last === i ? 1 : 0, transform: `scale(${last === i ? 1 : 1.12})`,
            transition: "opacity .35s ease, transform .6s cubic-bezier(.2,.8,.2,1)",
          }} />
        ))}
      </div>
    </div>
  );
}
