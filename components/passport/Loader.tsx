"use client";

import { useEffect, useRef } from "react";

/**
 * Siri-style loader: a ring of glowing dots that each breathe at their own pace
 * while the ring drifts at an uneven speed, so it never quite repeats.
 */
export default function Loader({ size = 20, speed = 1, className }: { size?: number; speed?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const sp = useRef(speed);
  sp.current = speed;

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const r = window.devicePixelRatio || 1;
    c.width = c.height = size * r;
    const dots = Array.from({ length: 7 }, () => ({
      f1: 1.3 + Math.random() * 1.6, f2: 2.4 + Math.random() * 2.2,
      p1: Math.random() * 6, p2: Math.random() * 6, w: 0.7 + Math.random(),
    }));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let rot = Math.random() * 6, T = Math.random() * 10, last = 0, raf = 0;

    const draw = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) * sp.current : 0;
      last = now; T += dt;
      rot += dt * (1.1 + 0.9 * Math.sin(T * 0.8) + 0.4 * Math.sin(T * 2.3));
      ctx.setTransform(r, 0, 0, r, 0, 0);
      ctx.clearRect(0, 0, size, size);
      const R = size * 0.3, cx = size / 2;
      dots.forEach((d, i) => {
        const a = rot + (i * Math.PI * 2) / 7 + 0.18 * Math.sin(T * d.w + d.p1);
        const n = (Math.sin(T * d.f1 + d.p1) + Math.sin(T * d.f2 + d.p2) + 2) / 4;
        const rad = size * (0.055 + 0.085 * n * n);
        const hue = 270 + 40 * Math.sin(a) + 15 * Math.sin(T + i);
        ctx.fillStyle = `hsl(${hue} 85% ${58 + 12 * n}%)`;
        ctx.shadowColor = `hsl(${hue} 95% 62%)`;
        ctx.shadowBlur = rad * 4;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * R, cx + Math.sin(a) * R, rad, 0, Math.PI * 2);
        ctx.fill();
      });
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [size]);

  return <canvas ref={ref} className={className} aria-hidden="true" style={{ width: size, height: size }} />;
}
