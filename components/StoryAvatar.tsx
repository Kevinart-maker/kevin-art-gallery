"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion, type Transition } from "motion/react";
import { site, stories } from "@/lib/content";

const DURATION = 4500;

/**
 * The ring around the photo, drawn as an SVG circle so it can break apart like Instagram's:
 * the solid ring splits into uneven dashes, they shrink to dots while the ring turns
 * (easing in and out, not a constant spin), then they grow back and close up again.
 */
function StoryRing({ size, play, seen, onDone }: { size: number; play: number; seen: boolean; onDone?: () => void }) {
  const circle = useRef<SVGCircleElement>(null);
  const r = size / 2 - 1.75;
  const C = 2 * Math.PI * r;
  useEffect(() => {
    const el = circle.current;
    if (!el || !play) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { onDone?.(); return; }
    const N = 22, seg = C / N, dur = 1500;
    const seed = Array.from({ length: N }, (_, i) => ({ a: Math.sin(i * 12.9898) * 0.5 + 0.5, b: Math.cos(i * 4.1414) * 0.5 + 0.5 }));
    const io = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    let raf = 0; const t0 = performance.now();
    const frame = (now: number) => {
      const u = Math.min(1, (now - t0) / dur);
      // how broken the ring is: 0 = solid, 1 = tiny dots. Breaks fast, closes slower.
      const broken = u < 0.35 ? io(u / 0.35) : 1 - io((u - 0.35) / 0.65);
      const parts: number[] = [];
      for (let i = 0; i < N; i++) {
        const wobble = 0.55 + 0.9 * (seed[i].a * (1 - u) + seed[i].b * u);   // uneven, and the unevenness drifts
        const dash = Math.max(0.6, seg * (1 - broken * 0.92 * Math.min(1.25, wobble)));
        parts.push(dash, Math.max(0, seg - dash));
      }
      el.style.strokeDasharray = parts.map((x) => x.toFixed(2)).join(" ");
      el.style.strokeWidth = (2.5 - broken * 0.9).toFixed(2);
      el.style.transform = `rotate(${(-90 + 300 * io(u)).toFixed(2)}deg)`;
      if (u < 1) raf = requestAnimationFrame(frame);
      else { el.style.strokeDasharray = ""; el.style.strokeWidth = "2.5"; el.style.transform = "rotate(-90deg)"; onDone?.(); }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);
  const gid = "story-ring-grad";
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#1d1d1f" />
          <stop offset="0.55" stopColor="#6e6e73" />
          <stop offset="1" stopColor="#1d1d1f" />
        </linearGradient>
      </defs>
      <circle
        ref={circle} cx={size / 2} cy={size / 2} r={r} fill="none" strokeLinecap="round" strokeWidth={2.5}
        stroke={seen ? "#d2d2d7" : `url(#${gid})`}
        style={{ transformOrigin: "50% 50%", transform: "rotate(-90deg)", transition: "stroke .3s ease" }}
      />
    </svg>
  );
}

/**
 * Profile photo with Instagram-style stories.
 * Ring: dashed and spinning on first load, then solid; grey once watched.
 * Viewer: tap right/left, swipe left/right, swipe down to close, hold to pause,
 * arrow keys and Escape on a keyboard.
 */
export default function StoryAvatar({
  size = 60,
  layoutId,
  transition,
}: {
  size?: number;
  layoutId?: string;
  transition?: Transition;
}) {
  const [ringPlay, setRingPlay] = useState(0);
  const opening = useRef(false);
  const [seen, setSeen] = useState(false);
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const [, tick] = useState(0);
  const [drag, setDrag] = useState({ x: 0, y: 0, axis: null as null | "x" | "y" });
  const p = useRef(0);
  const held = useRef(false);
  const start = useRef<{ x: number; y: number; t: number } | null>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const n = stories.length;

  // play the ring once when the page loads
  useEffect(() => { const t = setTimeout(() => setRingPlay(1), 250); return () => clearTimeout(t); }, []);

  const close = useCallback(() => { setOpen(false); setSeen(true); setDrag({ x: 0, y: 0, axis: null }); opener.current?.focus(); }, []);
  const go = useCallback((d: number) => {
    p.current = 0;
    setI((cur) => {
      const nx = cur + d;
      if (nx >= n) { close(); return cur; }
      return Math.max(0, nx);
    });
  }, [n, close]);

  // progress timer
  useEffect(() => {
    if (!open) return;
    let raf = 0, prev = performance.now();
    const loop = (now: number) => {
      const dt = now - prev; prev = now;
      if (!held.current) {
        p.current += dt / DURATION;
        if (p.current >= 1) go(1);
      }
      tick((x) => x + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [open, go]);

  // keyboard + lock page scroll while open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = prevOverflow; };
  }, [open, close, go]);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    start.current = { x: e.clientX, y: e.clientY, t: performance.now() };
    held.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    const s = start.current; if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    let axis = drag.axis;
    if (!axis && Math.hypot(dx, dy) > 8) axis = Math.abs(dy) > Math.abs(dx) ? "y" : "x";
    if (axis === "y") setDrag({ x: 0, y: Math.max(0, dy), axis });
    else if (axis === "x") setDrag({ x: dx, y: 0, axis });
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = start.current; start.current = null; held.current = false;
    if (!s) return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y, dt = performance.now() - s.t;
    const fast = dt < 300;
    if (drag.axis === "y" && (dy > 120 || (fast && dy > 50))) return close();
    if (drag.axis === "x" && (Math.abs(dx) > 70 || (fast && Math.abs(dx) > 30))) { setDrag({ x: 0, y: 0, axis: null }); return go(dx < 0 ? 1 : -1); }
    setDrag({ x: 0, y: 0, axis: null });
    // a quick tap (not a hold): right side = next, left third = back
    if (!drag.axis && dt < 250) {
      const r = e.currentTarget.getBoundingClientRect();
      go(e.clientX - r.left < r.width / 3 ? -1 : 1);
    }
  };

  const pulled = drag.axis === "y" ? Math.min(1, drag.y / 400) : 0;
  const dragging = !!drag.axis;

  return (
    <>
      <button
        ref={opener}
        className="story-btn"
        onClick={() => {
          // like Instagram: the ring "loads" for a moment, then the story opens
          if (opening.current) return;
          opening.current = true;
          setRingPlay((x) => x + 1);
          setTimeout(() => { opening.current = false; p.current = 0; setI(0); setOpen(true); }, 650);
        }}
        aria-label={`View ${site.name}'s stories`}
        style={{ position: "relative", width: size, height: size, flex: "none", padding: 4, border: "none", borderRadius: "50%", background: "transparent", cursor: "pointer" }}
      >
        <motion.span
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.35, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          <StoryRing size={size} play={ringPlay} seen={seen} />
        </motion.span>
        <motion.div
          layoutId={layoutId}
          transition={transition}
          style={{ position: "relative", width: "100%", height: "100%", borderRadius: 9999, overflow: "hidden", border: "2px solid #fff" }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={site.avatar} alt={site.name} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />
        </motion.div>
      </button>

      {open && createPortal(
        <div role="dialog" aria-modal="true" aria-label="Stories"
          style={{ position: "fixed", inset: 0, zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", background: `rgba(10,10,12,${0.94 * (1 - pulled)})`, animation: "storyin .35s cubic-bezier(.2,.8,.2,1) both" }}>
          <div
            onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
            onPointerCancel={() => { start.current = null; held.current = false; setDrag({ x: 0, y: 0, axis: null }); }}
            style={{
              position: "relative", height: "min(86vh, 760px)", aspectRatio: "9 / 16", maxWidth: "94vw", borderRadius: 18, overflow: "hidden",
              background: "#000", userSelect: "none", touchAction: "none", cursor: "pointer",
              transform: `translate(${drag.x * 0.35}px, ${drag.y}px) scale(${1 - pulled * 0.25}) rotate(${drag.x * 0.01}deg)`,
              transition: dragging ? "none" : "transform .35s cubic-bezier(.2,.8,.2,1)",
            }}
          >
            {stories.map((s, k) => (
              <div key={s.src} style={{ position: "absolute", inset: 0, opacity: k === i ? 1 : 0, transition: "opacity .3s ease" }}>
                {s.wide && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={s.src} alt="" aria-hidden="true" style={{ position: "absolute", inset: "-10%", width: "120%", height: "120%", objectFit: "cover", filter: "blur(28px) brightness(.55)" }} />
                )}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={s.src} alt={s.alt} draggable={false} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: s.wide ? "contain" : "cover" }} />
              </div>
            ))}
            <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 120, background: "linear-gradient(rgba(0,0,0,.5),rgba(0,0,0,0))", pointerEvents: "none" }} />
            <div style={{ position: "absolute", left: 10, right: 10, top: 10, display: "flex", gap: 4 }}>
              {stories.map((s, k) => (
                <div key={s.src} style={{ flex: 1, height: 2, borderRadius: 2, background: "rgba(255,255,255,.35)", overflow: "hidden" }}>
                  <div style={{ height: "100%", background: "#fff", width: `${k < i ? 100 : k === i ? Math.min(100, p.current * 100) : 0}%` }} />
                </div>
              ))}
            </div>
            <div style={{ position: "absolute", left: 14, right: 56, top: 24, display: "flex", alignItems: "center", gap: 10, color: "#fff", pointerEvents: "none" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={site.avatar} alt="" style={{ width: 30, height: 30, borderRadius: "50%", objectFit: "cover" }} />
              <span style={{ fontSize: 14, fontWeight: 600 }}>{site.name}</span>
              <span style={{ fontSize: 13, color: "rgba(255,255,255,.7)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{stories[i].caption}</span>
            </div>
            {/* Close sits in the header row, inside the story, like Instagram. Pointer events stop here so a tap doesn't also skip a story. */}
            <button
              onClick={close}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              aria-label="Close stories"
              style={{ position: "absolute", right: 6, top: 17, width: 44, height: 44, border: "none", borderRadius: "50%", background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", touchAction: "manipulation" }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true" style={{ filter: "drop-shadow(0 1px 2px rgba(0,0,0,.35))" }}><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
