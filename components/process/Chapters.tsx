"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export type Section = { id: string; label: string };

function useAutoSections(given?: Section[]) {
  const [found, setFound] = useState<Section[]>(given ?? []);
  useEffect(() => {
    if (given) return;
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-chapters] [data-chapter], [data-chapters] h2[id]"));
    setFound(els.filter((el) => el.id).map((el) => ({ id: el.id, label: el.dataset.chapter || el.textContent || "" })));
  }, [given]);
  return found;
}

function useActive(ids: string[]) {
  const [active, setActive] = useState(ids[0]);
  const key = ids.join("|");
  useEffect(() => {
    const onScroll = () => {
      let cur = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.25) cur = id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return active;
}

/** Desktop: chapters as dots on a line (left column). Mobile: a rail of lines on the right edge. */
export default function Chapters({ sections: given, back = { href: "/", label: "Return" } }: { sections?: Section[]; back?: { href: string; label: string } }) {
  const sections = useAutoSections(given);
  const active = useActive(sections.map((s) => s.id));
  return (
    <>
      <Link href={back.href} className="back-m" style={{ alignItems: "center", gap: 6, minHeight: 44, fontSize: 14, color: "#6e6e73" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
        {back.label}
      </Link>
      <aside className="side-l">
        <Link href={back.href} style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 32, fontSize: 14, color: "#6e6e73" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#86868b" /><path d="M13.5 8l-4 4 4 4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          {back.label}
        </Link>
        <nav aria-label="Chapters" style={{ position: "relative", marginTop: 20 }}>
          <div style={{ position: "absolute", left: 3, top: 10, bottom: 10, width: 1, background: "#e5e5ea" }} />
          {sections.map((s) => {
            const on = s.id === active;
            return (
              <a key={s.id} href={`#${s.id}`} aria-current={on ? "location" : undefined} style={{ position: "relative", display: "block", padding: "6px 0 6px 20px", fontSize: 14, lineHeight: 1.4, color: on ? "#1d1d1f" : "#6e6e73", transition: "color .2s ease" }}>
                <span style={{ position: "absolute", left: 0, top: 13, width: 7, height: 7, borderRadius: "50%", background: on ? "#1d1d1f" : "#d2d2d7", transform: `scale(${on ? 1 : 0.7})`, transition: "background .2s ease, transform .2s ease" }} />
                {s.label}
              </a>
            );
          })}
        </nav>
      </aside>

      <nav className="toc-m" aria-label="On this page" style={{ position: "fixed", right: 8, top: "50%", transform: "translateY(-50%)", zIndex: 10 }}>
        <button className="rail btn-reset" aria-label="Open chapters" style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10, padding: "14px 8px 14px 20px" }}>
          {sections.map((s) => <span key={s.id} style={{ display: "block", height: 2, width: 22, borderRadius: 2, background: s.id === active ? "#1d1d1f" : "#d2d2d7", transition: "background .3s ease" }} />)}
        </button>
        <div className="card" style={{ position: "absolute", right: 4, top: "50%", width: 248, padding: "12px 8px", background: "#fff", border: "1px solid #e5e5ea", borderRadius: 16, boxShadow: "0 2px 6px rgba(0,0,0,.04), 0 16px 40px rgba(0,0,0,.1)" }}>
          {sections.map((s) => {
            const on = s.id === active;
            return <a key={s.id} href={`#${s.id}`} style={{ display: "block", padding: "9px 12px", borderRadius: 8, fontSize: 14, lineHeight: 1.3, color: on ? "#1d1d1f" : "#6e6e73", fontWeight: on ? 500 : 400, background: on ? "#f5f5f7" : "transparent" }}>{s.label}</a>;
          })}
        </div>
      </nav>
    </>
  );
}
