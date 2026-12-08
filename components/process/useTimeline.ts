"use client";

import { useEffect, useRef, useState } from "react";

export type Timeline = {
  t: number;              // 0..1, where the playhead is
  playing: boolean;
  speed: number;
  setSpeed: (s: number) => void;
  togglePlay: () => void;
  flip: () => void;       // play once toward the other end (like tapping the real thing)
  scrubTo: (t: number) => void;
  setDragging: (d: boolean) => void;
  release: () => void;    // after dragging the component: finish toward the nearest end
  getT: () => number;
};

/**
 * Drives a figure like a video. `hold` is how long it rests at the end of a loop
 * (as a fraction of the duration) before starting again.
 */
export function useTimeline(duration = 1600, hold = 0.4): Timeline {
  const s = useRef({ p: 0, mode: "loop" as "loop" | "once", dir: 1, play: true, sp: 1, drag: false });
  const [, force] = useState(0);
  const rerender = () => force((x) => x + 1);

  useEffect(() => {
    let raf = 0, last: number | null = null;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { s.current.play = false; s.current.p = 1; rerender(); }
    const loop = (now: number) => {
      const f = s.current;
      if (last != null && f.play && !f.drag) {
        const step = Math.min(64, now - last) / duration * f.sp;
        if (f.mode === "loop") f.p = (f.p + step) % (1 + hold);
        else {
          f.p += f.dir * step;
          if (f.dir > 0 && f.p >= 1) { f.p = 1; f.play = false; }
          if (f.dir < 0 && f.p <= 0) { f.p = 0; f.play = false; }
        }
        rerender();
      }
      last = now;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [duration, hold]);

  const f = s.current;
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  return {
    t: Math.min(f.p, 1),
    playing: f.play,
    speed: f.sp,
    getT: () => Math.min(s.current.p, 1),
    setSpeed: (v) => { f.sp = v; rerender(); },
    togglePlay: () => {
      if (f.play) f.play = false;
      else { f.mode = "loop"; f.dir = 1; if (f.p >= 1) f.p = 0; f.play = true; }
      rerender();
    },
    flip: () => { const t = Math.min(f.p, 1); f.p = t; f.mode = "once"; f.dir = t >= 0.5 ? -1 : 1; f.play = true; rerender(); },
    scrubTo: (t) => { f.p = clamp(t); f.play = false; f.mode = "loop"; rerender(); },
    setDragging: (d) => { f.drag = d; if (d) f.play = false; rerender(); },
    release: () => { f.mode = "once"; f.dir = f.p >= 0.5 ? 1 : -1; f.play = true; rerender(); },
  };
}
