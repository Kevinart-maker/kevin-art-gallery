import type { Metadata } from "next";
import Link from "next/link";
import Avatar from "@/components/Avatar";
import PodcastCard from "@/components/PodcastCard";
import { rightNow, site, socials } from "@/lib/content";

export const metadata: Metadata = { title: "Me, Kevin Odeyemi" };

const label: React.CSSProperties = { margin: "0 0 6px", fontSize: 13, fontWeight: 500, color: "#6e6e73" };

export default function Me() {
  return (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: "0 24px" }}>
      <header style={{ padding: "24px 0" }}>
        <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 44, fontSize: 14, color: "#6e6e73" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          Home
        </Link>
      </header>

      <section style={{ paddingTop: 48, animation: "fadein .8s ease both" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Avatar size={56} />
          <div>
            <div style={{ fontSize: 15, fontWeight: 500 }}>{site.name}</div>
            <div style={{ marginTop: 1, fontSize: 14, color: "#6e6e73" }}>{site.role}, {site.age}</div>
          </div>
        </div>
        <p style={{ margin: "28px 0 0", fontSize: 18, lineHeight: 1.5, fontWeight: 500, letterSpacing: "-0.03em" }}>
          I&apos;m {site.age} and I build software. I&apos;m also a huge science nerd, and physics is the part that speaks to me most.
        </p>
        <p style={{ margin: "14px 0 0", fontSize: 16, lineHeight: 1.6, color: "#424245" }}>
          I think a lot about how much faster we&apos;d move if people could start where others stopped, instead of learning everything from zero. That&apos;s probably why I like building tools, and why I share what I learn in public.
        </p>
      </section>

      <section style={{ paddingTop: 48 }}>
        <h2 style={{ ...label, marginBottom: 14 }}>On repeat</h2>
        <PodcastCard />
      </section>

      <section style={{ paddingTop: 48 }}>
        <h2 style={label}>Find me</h2>
        {socials.map((s) => (
          <a key={s.name} className="soc" href={s.href} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, minHeight: 52, padding: "0 12px", margin: "0 -12px", borderRadius: 12, color: "#1d1d1f", transition: "background .2s ease", borderTop: s.top ? "none" : "1px solid #f0f0f2" }}>
            <span style={{ display: "flex", alignItems: "baseline", gap: 10, minWidth: 0 }}>
              <span style={s.top ? { fontSize: 20, fontWeight: 600 } : { fontSize: 15, fontWeight: 500 }}>{s.name}</span>
              <span style={{ fontSize: 14, color: "#6e6e73", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{s.handle}</span>
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 10, flex: "none" }}>
              {s.top && <span style={{ fontSize: 12, color: "#6e6e73" }}>Most active</span>}
              <svg className="arr" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg>
            </span>
          </a>
        ))}
      </section>

      <section style={{ paddingTop: 48 }}>
        <h2 style={label}>Right now</h2>
        {rightNow.map((r) => (
          <div key={r.label} className="row"><span style={{ fontWeight: 500 }}>{r.label}</span><span style={{ color: "#6e6e73" }}>{r.value}</span></div>
        ))}
      </section>

      <footer style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, marginTop: 80, padding: "24px 0 36px", borderTop: "1px solid #e5e5ea", fontSize: 13, color: "#6e6e73" }}>
        <span>© 2026 {site.name}</span>
        <a href={`mailto:${site.email}`} style={{ color: "#6e6e73" }}>{site.email}</a>
      </footer>
    </div>
  );
}
