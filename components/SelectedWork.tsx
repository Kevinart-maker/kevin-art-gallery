"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Demo from "./Demo";
import LoopVideo from "./LoopVideo";
import { pieces, projects } from "@/lib/content";
import { sound } from "./stickman/sound";

type Item = { key: string; title: string; kind: string; desc: string; href: string; cta: string; ratio: string; render: React.ReactNode };

const fill: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };

// Everything shown on the homepage, in order. Add projects and pieces in lib/content.ts.
const items: Item[] = [
  ...projects.map((p) => ({
    key: p.href, title: p.title, kind: "Product", desc: p.meta, href: p.href, cta: p.cta, ratio: "16 / 10",
    render: p.video
      ? <LoopVideo src={p.video} poster={p.poster} ariaLabel={`${p.title} ${p.screen}`} style={fill} />
      // eslint-disable-next-line @next/next/no-img-element
      : p.image ? <img src={p.image} alt={`${p.title} ${p.screen}`} style={fill} /> : null,
  })),
  ...pieces.map((p) => ({
    key: p.slug, title: p.title, kind: "Interaction", desc: p.desc.replace(/\.$/, ""), href: `/interactions/${p.slug}`, cta: "See process", ratio: "760 / 530",
    render: <Scaled><Demo kind={p.kind} /></Scaled>,
  })),
];

/**
 * The top of the homepage: the intro stays put on the left while the work scrolls past on the right,
 * and the list under the intro follows whichever piece is on screen. `after` sits under the work, in the same column.
 */
export default function SelectedWork({ children, after }: { children: React.ReactNode; after?: React.ReactNode }) {
  const works = useRef<(HTMLElement | null)[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const look = () => {
      let best = 0, most = 0;
      works.current.forEach((el, i) => {
        const r = el!.getBoundingClientRect(), seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
        if (seen > most) { most = seen; best = i; }
      });
      if (most > 0) setCurrent(best);
    };
    look();
    addEventListener("scroll", look, { passive: true }); addEventListener("resize", look);
    return () => { removeEventListener("scroll", look); removeEventListener("resize", look); };
  }, []);

  const show = (i: number) => {
    sound.play("select", { pitch: i > current ? 3 : -3 });
    works.current[i]?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  };

  return (
    <div className="cols" style={{ paddingTop: 48, paddingBottom: 96 }}>
      {/* data-solid and not data-line: this column moves with the screen, so the stickman shouldn't stand on it */}
      <aside className="col-still" data-solid="">
        {children}
        <h2 style={{ margin: "48px 0 4px", fontSize: 13, fontWeight: 500, color: "#6e6e73" }}>Selected</h2>
        {items.map((it, i) => (
          <button key={it.key} onClick={() => show(i)} className="pick" data-off={i !== current}>
            <span style={{ fontWeight: 500 }}>{it.title}</span><span style={{ color: "#6e6e73" }}>{it.kind}</span>
          </button>
        ))}
      </aside>
      <div className="col-main">
      <div id="work" style={{ display: "flex", flexDirection: "column", gap: 88, scrollMarginTop: 48 }}>
        {items.map((it, i) => (
          <Link key={it.key} href={it.href} onClick={() => sound.play("open")} ref={(el) => { works.current[i] = el; }} className="work-item">
            <span className="work-pic" style={{ aspectRatio: it.ratio }}>{it.render}</span>
            <span style={{ display: "block", marginTop: 20, fontSize: 14, lineHeight: 1.45 }}>
              <span style={{ display: "block", fontWeight: 500 }}><span data-line="">{it.title}</span></span>
              <span style={{ display: "block", color: "#6e6e73" }}><span data-line="">{it.desc}</span></span>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4, marginTop: 10, fontWeight: 500 }}>
                <span data-line={`cta-${it.key}`}>{it.cta}</span>
                <svg className="arr" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6" /></svg>
              </span>
            </span>
          </Link>
        ))}
      </div>
      {after}
      </div>
    </div>
  );
}

/** Interactions are drawn at 760x530, then scaled to whatever width they get. */
function Scaled({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [k, setK] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setK(el.clientWidth / 760));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <span ref={ref} style={{ position: "absolute", inset: 0, display: "block" }}>
      {k > 0 && (
        <div style={{ position: "absolute", left: 0, top: 0, width: 760, height: 530, transform: `scale(${k})`, transformOrigin: "0 0", pointerEvents: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ transform: "scale(1.9)", flex: "none" }}>{children}</div>
        </div>
      )}
    </span>
  );
}
