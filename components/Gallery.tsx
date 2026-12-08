"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Demo from "./Demo";
import { pieces, projects, pad } from "@/lib/content";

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
    key: p.title, title: p.title, meta: p.meta, href: p.href, cta: p.cta, external: true,
    render: p.image
      ? <img src={p.image} alt={`${p.title} ${p.screen}`} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      : <ScreenStandIn title={p.screen} />,
  })),
  interactions: pieces.map((p, i) => ({
    key: p.slug, title: p.title,
    meta: `No. ${pad(i + 1)} · ${p.year}${p.builtFor ? ` · Built for ${p.builtFor}` : ""}`,
    href: `/interactions/${p.slug}`, cta: "See process",
    render: (
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ transform: "scale(1.9)", flex: "none" }}><Demo kind={p.kind} /></div>
      </div>
    ),
  })),
};

// 3D slot for an offset from the current piece: 0 = back wall, + = right wall, - = left wall
function slot(o: number) {
  if (o === 0) return "translate3d(0px,-60px,-398px) rotateY(0deg) scale(1)";
  const s = o < 0 ? -1 : 1, k = Math.abs(o);
  const z = k === 1 ? -100 : k === 2 ? 470 : 760;
  return `translate3d(${s * 558}px,-50px,${z}px) rotateY(${s < 0 ? 90 : -90}deg) scale(.75)`;
}

const plane = (extra: React.CSSProperties): React.CSSProperties => ({ position: "absolute", ...extra });
const strip = (left: string): React.CSSProperties => ({ position: "absolute", left, top: "4%", width: 14, height: "92%", background: "#fff", boxShadow: "0 0 24px 6px rgba(255,255,255,.9), 0 0 2px rgba(0,0,0,.08)" });

export default function Gallery() {
  const [tab, setTab] = useState<"projects" | "interactions">("projects");
  const [idx, setIdx] = useState(0);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  // shrink the whole room on narrow screens so both walls stay visible
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(Math.min(1, window.innerWidth / 1000));
    fit(); window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const items = sets[tab];
  const n = items.length;
  const cur = items[Math.min(idx, n - 1)];
  const go = (d: number) => setIdx((i) => ((i + d) % n + n) % n);
  const off = (i: number) => { let o = ((i - idx) % n + n) % n; if (o > n / 2) o -= n; return o; };
  const guard = (e: React.MouseEvent) => { if (swiped.current) { e.preventDefault(); swiped.current = false; } };
  const switchTab = (t: "projects" | "interactions") => { setTab(t); setIdx(0); };

  const tabStyle = (on: boolean): React.CSSProperties => ({ border: "none", cursor: "pointer", padding: "7px 14px", borderRadius: 999, fontSize: 14, background: on ? "#1d1d1f" : "#f5f5f7", color: on ? "#fff" : "#6e6e73" });

  const CtaLink = ({ children, style, ariaLabel }: { children?: React.ReactNode; style: React.CSSProperties; ariaLabel?: string }) =>
    cur.external
      ? <a href={cur.href} onClick={guard} aria-label={ariaLabel} style={style}>{children}</a>
      : <Link href={cur.href} onClick={guard} aria-label={ariaLabel} style={style}>{children}</Link>;

  return (
    <section id="gallery" style={{ position: "relative" }}>
      <div role="tablist" aria-label="Show" style={{ display: "flex", justifyContent: "center", gap: 4, position: "relative", zIndex: 3 }}>
        <button role="tab" aria-selected={tab === "projects"} onClick={() => switchTab("projects")} style={tabStyle(tab === "projects")}>Projects</button>
        <button role="tab" aria-selected={tab === "interactions"} onClick={() => switchTab("interactions")} style={tabStyle(tab === "interactions")}>Interactions</button>
      </div>

      <div
        aria-label="Gallery"
        onPointerDown={(e) => { startX.current = e.clientX; swiped.current = false; }}
        onPointerUp={(e) => {
          if (startX.current == null) return;
          const dx = e.clientX - startX.current; startX.current = null;
          if (Math.abs(dx) > 40 && n > 1) { swiped.current = true; go(dx < 0 ? 1 : -1); }
        }}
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
            const o = off(i), hidden = Math.abs(o) >= 3;
            return (
              <div
                key={tab + it.key}
                onClick={() => { if (o !== 0) setIdx(i); }}
                style={{
                  position: "absolute", left: -380, top: -265, width: 760, height: 530, background: "#f5f5f7",
                  boxShadow: "0 2px 4px rgba(0,0,0,.06), 0 40px 80px rgba(0,0,0,.14)", overflow: "hidden", cursor: "pointer",
                  transition: hidden ? "none" : "transform 1.2s cubic-bezier(.65,0,.35,1), opacity .8s ease",
                  transform: slot(o), opacity: hidden ? 0 : 1,
                }}
              >
                {it.render}
                {o === 0 && <CtaLink ariaLabel={`${it.cta}: ${it.title}`} style={{ position: "absolute", inset: 0, cursor: "pointer" }} />}
              </div>
            );
          })}
        </div>
        </div>

        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 110, background: "linear-gradient(#fff,rgba(255,255,255,0))", pointerEvents: "none" }} />
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 180, background: "linear-gradient(rgba(255,255,255,0),#fff)", pointerEvents: "none" }} />

        <div style={{ position: "absolute", left: "50%", top: `calc(50% + ${Math.round(158 * scale)}px)`, transform: "translateX(-50%)", textAlign: "center", pointerEvents: "none", whiteSpace: "nowrap" }}>
          <div style={{ fontSize: 14, fontWeight: 500 }}>{cur.title}</div>
          <div style={{ marginTop: 2, fontSize: 13, color: "#6e6e73", fontVariantNumeric: "tabular-nums" }}>{cur.meta}</div>
          <CtaLink style={{ pointerEvents: "auto", display: "inline-flex", alignItems: "center", gap: 4, minHeight: 40, padding: "0 8px", fontSize: 13, fontWeight: 500 }}>
            {cur.cta}<Chevron size={12} />
          </CtaLink>
        </div>

        {n > 1 && (
          <div style={{ position: "absolute", left: "50%", bottom: 36, transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 18 }}>
            <button className="navbtn" onClick={() => go(-1)} aria-label="Previous" style={navBtn}><Chevron dir="left" /></button>
            <span style={{ minWidth: 56, textAlign: "center", fontSize: 13, color: "#6e6e73", fontVariantNumeric: "tabular-nums" }}>{pad(idx + 1)} / {pad(n)}</span>
            <button className="navbtn" onClick={() => go(1)} aria-label="Next" style={navBtn}><Chevron /></button>
          </div>
        )}
      </div>
    </section>
  );
}

const navBtn: React.CSSProperties = { width: 44, height: 44, borderRadius: "50%", border: "none", background: "#fff", boxShadow: "0 1px 2px rgba(0,0,0,.08), 0 6px 20px rgba(0,0,0,.08)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: "#1d1d1f" };
