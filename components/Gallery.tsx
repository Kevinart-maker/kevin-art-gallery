"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Demo from "./Demo";
import LoopVideo from "./LoopVideo";
import { pieces, projects, pad } from "@/lib/content";
import { sound } from "./stickman/sound";

type Item = {
  key: string;
  title: string;
  meta: string;
  href: string;
  cta: string;
  external?: boolean;
  render: React.ReactNode;
};

const Chevron = ({ dir = "right", size = 16 }: { dir?: "left" | "right"; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
  </svg>
);

function ScreenStandIn({ title }: { title: string }) {
  return (
    <div style={{ position: "absolute", inset: 44, background: "#fff", borderRadius: 14, boxShadow: "0 1px 3px rgba(0,0,0,.06)", display: "flex", overflow: "hidden" }}>
      <div style={{ width: 150, flex: "none", borderRight: "1px solid #ececef", padding: "22px 18px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ fontSize: 16, fontWeight: 600 }}>Tachy</div>
        {[80, 65, 72, 58].map((w, i) => <div key={i} style={{ height: 8, width: `${w}%`, borderRadius: 4, background: i === 0 ? "#1d1d1f" : "#e5e5ea" }} />)}
      </div>
      <div style={{ flex: 1, padding: "22px 26px", display: "flex", flexDirection: "column", gap: 18 }}>
        <div style={{ fontSize: 20, fontWeight: 600 }}>{title}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ height: 72, borderRadius: 10, background: "#f5f5f7" }} />)}
        </div>
        <div style={{ flex: 1, borderRadius: 10, background: "#f5f5f7" }} />
      </div>
    </div>
  );
}

const sets: Record<"projects" | "interactions", Item[]> = {
  projects: projects.map((p) => ({
    key: p.title, title: p.title, meta: p.meta, href: p.href, cta: p.cta, external: p.href.startsWith("http"),
    render: p.video
      ? (
        <LoopVideo
          src={p.video}
          poster={p.poster}
          ariaLabel={`${p.title} ${p.screen}`}
          style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", background: "#0a0a0c", pointerEvents: "none" }}
        />
      )
      : p.image
        ? <img src={p.image} alt={`${p.title} ${p.screen}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }} />
        : <ScreenStandIn title={p.screen} />,
  })),
  interactions: pieces.map((p, i) => ({
    key: p.slug, title: p.title,
    meta: `No. ${pad(i + 1)}${p.builtFor ? ` · Built for ${p.builtFor}` : ""}`,
    href: `/interactions/${p.slug}`, cta: "See process",
    render: (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: "scale(1.9)", flex: "none" }}><Demo kind={p.kind} /></div>
      </div>
    ),
  })),
};

// Where a piece sits for a (fractional) offset from the current one.
// 0 = back wall, +1 = right wall, -1 = left wall, ±2 further along the side walls.
// Between the back wall and a side wall the piece lifts toward you and shrinks a little,
// so it never passes through a wall.
const easeIO = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
function pose(o: number) {
  const s = o < 0 ? -1 : 1, a = Math.abs(o);
  if (a <= 1) {
    const u = a, lift = Math.sin(Math.PI * u);
    const x = s * 558 * u - s * 120 * lift;
    const z = -398 + (298 * u) + 300 * lift;
    const y = -60 + 10 * u;
    const rot = -s * 90 * u;
    const sc = (1 - 0.25 * u) * (1 - 0.32 * lift);
    return { t: `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateY(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`, op: 1 };
  }
  const u = Math.min(a - 1, 2);           // slide along the side wall
  const z = -100 + 570 * Math.min(u, 1) + 290 * Math.max(0, u - 1);
  const op = a <= 2 ? 1 : Math.max(0, 1 - (a - 2) / 0.6);
  return { t: `translate3d(${s * 558}px,-50px,${z.toFixed(1)}px) rotateY(${-s * 90}deg) scale(.75)`, op };
}

const plane = (extra: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...extra });
const strip = (left: string): React.CSSProperties => ({ position: "absolute", left, top: "4%", width: 14, height: "92%", background: "#fff", boxShadow: "0 0 24px 6px rgba(255,255,255,.9), 0 0 2px rgba(0,0,0,.08)" });

// One gallery for now: Tachy and the interactions hang in the same room.
// Flip to true to bring back the Projects | Interactions tabs once there's more to show.
const SHOW_TABS = false;

export default function Gallery() {
  const [tab, setTab] = useState<"projects" | "interactions">("projects");
  const tabRef = useRef(tab);
  tabRef.current = tab;
  const tabRefs = useRef<Record<"projects" | "interactions", HTMLButtonElement | null>>({ projects: null, interactions: null });
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const [pillReady, setPillReady] = useState(false);
  const [p, setP] = useState(0);           // continuous position, 3.4 = between pieces 3 and 4
  const pRef = useRef(0);
  const raf = useRef(0);
  const drag = useRef<{ x: number; p0: number; moving: boolean } | null>(null);
  const swiped = useRef(false);
  // shrink the whole room on narrow screens so both walls stay visible
  const [scale, setScale] = useState(1);
  // Small screens get a plain stacked list instead of the 3D room (CSS hides the other one).
  const [flat, setFlat] = useState(false);
  useLayoutEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const on = () => setFlat(mq.matches);
    on(); mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  useEffect(() => {
    const fit = () => setScale(Math.min(1, window.innerWidth / 1000));
    fit(); window.addEventListener("resize", fit);
    return () => { window.removeEventListener("resize", fit); cancelAnimationFrame(raf.current); };
  }, []);

  const measurePill = (t: "projects" | "interactions") => {
    const el = tabRefs.current[t];
    if (!el) return;
    const left = el.offsetLeft;
    const width = el.offsetWidth;
    setPill((prev) => (prev && prev.left === left && prev.width === width ? prev : { left, width }));
  };

  useLayoutEffect(() => {
    measurePill(tab);
  }, [tab]);

  useEffect(() => {
    let active = true;
    const frame = requestAnimationFrame(() => {
      if (active) setPillReady(true);
    });
    const ro = new ResizeObserver(() => {
      if (active) measurePill(tabRef.current);
    });
    if (tabRefs.current.projects) ro.observe(tabRefs.current.projects);
    if (tabRefs.current.interactions) ro.observe(tabRefs.current.interactions);
    document.fonts?.ready.then(() => {
      if (active) measurePill(tabRef.current);
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, []);

  const items = SHOW_TABS ? sets[tab] : [...sets.projects, ...sets.interactions];
  const n = items.length;
  const wrap = (x: number) => ((x % n) + n) % n;
  const idx = wrap(Math.round(p));
  const cur = items[idx];
  const setPos = (v: number) => { pRef.current = v; setP(v); };
  const animateTo = (target: number, ms = 1100) => {
    cancelAnimationFrame(raf.current);
    const from = pRef.current, start = performance.now();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setPos(target); return; }
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / ms);
      setPos(from + (target - from) * easeIO(k));
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
  const turned = (d: number) => sound.play("select", { pitch: 3 * Math.sign(d) });
  const go = (d: number) => { if (n > 1) { turned(d); animateTo(Math.round(pRef.current) + d); } };
  const off = (i: number) => { let o = wrap(i - p); if (o > n / 2) o -= n; return o; };
  const guard = (e: React.MouseEvent) => { if (swiped.current) { e.preventDefault(); swiped.current = false; } else sound.play("open"); };
  const switchTab = (t: "projects" | "interactions") => {
    cancelAnimationFrame(raf.current);
    setTab(t);
    setPos(0);
  };
  const dragPx = 420 * scale;   // finger travel for one piece

  const tabStyle = (on: boolean): React.CSSProperties => ({
    position: "relative",
    zIndex: 1,
    border: "none",
    cursor: "pointer",
    padding: "6px 14px",
    borderRadius: 999,
    fontSize: 14,
    background: !pill && on ? "#1d1d1f" : "transparent",
    color: on ? "#fff" : "#6e6e73",
    transition: "color 200ms ease-out",
  });

  const CtaLink = ({ children, style, ariaLabel }: { children?: React.ReactNode; style: React.CSSProperties; ariaLabel?: string }) =>
    cur.external
      ? <a href={cur.href} onClick={guard} aria-label={ariaLabel} style={style}>{children}</a>
      : <Link href={cur.href} onClick={guard} aria-label={ariaLabel} style={style}>{children}</Link>;

  return (
    <section id="gallery" style={{ position: "relative" }}>
      {SHOW_TABS && (
      <div style={{ display: "flex", justifyContent: "center", position: "relative", zIndex: 3 }}>
        <div role="tablist" aria-label="Show" style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 2, padding: 3, borderRadius: 999, background: "#f5f5f7" }}>
          {pill && (
            <span
              aria-hidden="true"
              style={{
                position: "absolute",
                top: 3,
                bottom: 3,
                left: 0,
                width: pill.width,
                borderRadius: 999,
                background: "#1d1d1f",
                pointerEvents: "none",
                transform: `translateX(${pill.left}px)`,
                transition: pillReady ? "transform 220ms ease-out, width 220ms ease-out" : "none",
              }}
            />
          )}
          <button ref={(el) => { tabRefs.current.projects = el; }} role="tab" aria-selected={tab === "projects"} onClick={() => switchTab("projects")} style={tabStyle(tab === "projects")}>Projects</button>
          <button ref={(el) => { tabRefs.current.interactions = el; }} role="tab" aria-selected={tab === "interactions"} onClick={() => switchTab("interactions")} style={tabStyle(tab === "interactions")}>Interactions</button>
        </div>
      </div>
      )}

      <div className="gallery-flat">
        {items.map((it) => {
          const inner = (
            <>
              <FlatFrame>{flat ? it.render : null}</FlatFrame>
              <div style={{ marginTop: 14 }}>
                <div style={{ fontSize: 15, fontWeight: 500 }}><span data-line="" style={{ display: "inline-block" }}>{it.title}</span></div>
                <div style={{ marginTop: 2, fontSize: 13, color: "#6e6e73", fontVariantNumeric: "tabular-nums" }}><span data-line="" style={{ display: "inline-block" }}>{it.meta}</span></div>
                <div style={{ marginTop: 6, display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 500 }}><span data-line={`cta-${it.key}`}>{it.cta}</span><Chevron size={12} /></div>
              </div>
            </>
          );
          const style: React.CSSProperties = { display: "block", color: "inherit", textDecoration: "none" };
          return it.external
            ? <a key={it.key} href={it.href} target="_blank" rel="noreferrer" style={style}>{inner}</a>
            : <Link key={it.key} href={it.href} onClick={() => sound.play("open")} style={style}>{inner}</Link>;
        })}
      </div>

      <div
        className="gallery-3d"
        aria-label="Gallery"
        onPointerDown={(e) => { if (n < 2) return; cancelAnimationFrame(raf.current); drag.current = { x: e.clientX, p0: pRef.current, moving: false }; swiped.current = false; }}
        onPointerMove={(e) => {
          const d = drag.current; if (!d) return;
          const dx = e.clientX - d.x;
          if (!d.moving && Math.abs(dx) > 6) { d.moving = true; e.currentTarget.setPointerCapture(e.pointerId); }
          if (d.moving) setPos(d.p0 - dx / dragPx);
        }}
        onPointerUp={(e) => {
          const d = drag.current; drag.current = null; if (!d) return;
          if (!d.moving) { if (Math.round(pRef.current) !== pRef.current) animateTo(Math.round(pRef.current)); return; }
          swiped.current = true;
          const dx = e.clientX - d.x;
          let target = Math.round(pRef.current);
          if (target === Math.round(d.p0) && Math.abs(dx) > 40) target += dx < 0 ? 1 : -1;
          if (target !== Math.round(d.p0)) turned(target - d.p0);
          animateTo(target, 700);
        }}
        onPointerCancel={() => { drag.current = null; animateTo(Math.round(pRef.current), 500); }}
        style={{ position: "relative", height: Math.round(300 + 460 * scale), marginTop: -20, overflow: "hidden", touchAction: "pan-y", cursor: n > 1 ? "grab" : "default", userSelect: "none", animation: "fadein 1.4s ease .2s both" }}
      >
        <div style={{ position: "absolute", inset: `${-((1 / scale - 1) / 2) * 100}%`, perspective: 900, perspectiveOrigin: "50% 50%", transform: `scale(${scale})` }}>
        <div style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, transformStyle: "preserve-3d", animation: "walk 2.2s cubic-bezier(.16,1,.3,1) .2s both" }}>
          <div style={plane({ left: -562, top: -345, width: 1124, height: 690, background: "#f7f7f8", transform: "translate3d(0px,-40px,-400px)" })} />
          <div style={plane({ left: -350, top: -345, width: 700, height: 690, background: "linear-gradient(to right,#e4e4e7,#f2f2f4)", transform: "translate3d(-560px,-40px,-50px) rotateY(90deg)" })} />
          <div style={plane({ left: -350, top: -345, width: 700, height: 690, background: "linear-gradient(to right,#f2f2f4,#e4e4e7)", transform: "translate3d(560px,-40px,-50px) rotateY(-90deg)" })} />
          <div style={plane({ left: -562, top: -550, width: 1124, height: 1100, background: "radial-gradient(ellipse 40% 20% at 50% 2%,rgba(255,255,255,.9),rgba(255,255,255,0)),linear-gradient(to bottom,#dcdcdf,#b9b9bd 64%,#b0b0b4)", transform: "translate3d(0px,300px,150px) rotateX(90deg)" })} />
          <div style={plane({ left: -562, top: -350, width: 1124, height: 700, background: "#fbfbfc", transform: "translate3d(0px,-380px,-50px) rotateX(-90deg)" })}>
            <div style={strip("30%")} /><div style={strip("50%")} /><div style={strip("70%")} />
          </div>

          {items.map((it, i) => {
            const o = off(i), ps = pose(o), center = Math.abs(o) < 0.5;
            return (
              <div
                key={tab + it.key}
                onClick={() => { if (!center && !swiped.current) go(Math.round(o)); }}
                style={{
                  position: "absolute", left: -380, top: -265, width: 760, height: 530, background: "#f5f5f7",
                  boxShadow: "0 2px 4px rgba(0,0,0,.06), 0 40px 80px rgba(0,0,0,.14)", overflow: "hidden", cursor: "pointer",
                  transform: ps.t, opacity: ps.op, visibility: ps.op === 0 ? "hidden" : "visible", willChange: "transform",
                }}
              >
                {flat ? null : it.render}
                {center && Math.abs(o) < 0.05 && <CtaLink ariaLabel={`${it.cta}: ${it.title}`} style={{ position: "absolute", inset: 0, cursor: "pointer" }} />}
              </div>
            );
          })}
        </div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 110, background: "linear-gradient(#fff,rgba(255,255,255,0))", pointerEvents: "none" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 180, background: "linear-gradient(rgba(255,255,255,0),#fff)", pointerEvents: "none" }} />

        <div data-caption="" style={{ position: "absolute", left: "50%", top: `calc(50% + ${Math.round(158 * scale)}px)`, transform: "translateX(-50%)", textAlign: "center", pointerEvents: "none", whiteSpace: "nowrap" }}>
          <div style={{ fontSize: 14, fontWeight: 500 }}><span data-line="caption-title" style={{ display: "inline-block" }}>{cur.title}</span></div>
          <div style={{ marginTop: 2, fontSize: 13, color: "#6e6e73", fontVariantNumeric: "tabular-nums" }}><span data-line="caption-meta" style={{ display: "inline-block" }}>{cur.meta}</span></div>
          <CtaLink style={{ pointerEvents: "auto", display: "inline-flex", alignItems: "center", gap: 4, minHeight: 40, padding: "0 8px", fontSize: 13, fontWeight: 500 }}>
            <span data-line="caption-cta">{cur.cta}</span><Chevron size={12} />
          </CtaLink>
        </div>

        {n > 1 && (
          <div style={{ position: "absolute", left: "50%", bottom: 36, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 18 }}>
            <button className="navbtn" onClick={() => go(-1)} aria-label="Previous" style={navBtn}><Chevron dir="left" /></button>
            <span data-solid="" style={{ minWidth: 56, textAlign: "center", fontSize: 13, color: "#6e6e73", fontVariantNumeric: "tabular-nums" }}>{pad(idx + 1)} / {pad(n)}</span>
            <button className="navbtn" onClick={() => go(1)} aria-label="Next" style={navBtn}><Chevron /></button>
          </div>
        )}
      </div>
    </section>
  );
}

// Mobile card: the 760x530 piece scaled down to fit the card width, no 3D room.
function FlatFrame({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(() => setK(el.clientWidth / 760));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} style={{ position: "relative", width: "100%", aspectRatio: "760 / 530", background: "#f5f5f7", borderRadius: 16, overflow: "hidden" }}>
      {k > 0 && (
        <div style={{ position: "absolute", left: 0, top: 0, width: 760, height: 530, transform: `scale(${k})`, transformOrigin: "0 0", pointerEvents: "none" }}>
          {children}
        </div>
      )}
    </div>
  );
}

const navBtn: React.CSSProperties = { width: 44, height: 44, borderRadius: "50%", border: "none", background: "#fff", boxShadow: "0 1px 2px rgba(0,0,0,.08), 0 6px 20px rgba(0,0,0,.08)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#1d1d1f" };
