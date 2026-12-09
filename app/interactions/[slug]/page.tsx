import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Demo from "@/components/Demo";
import Chapters from "@/components/process/Chapters";
import { writeups } from "@/components/process/writeups";
import { pieces } from "@/lib/content";

export function generateStaticParams() {
  return pieces.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = pieces.find((x) => x.slug === slug);
  return { title: p ? `${p.title}, Kevin Odeyemi` : "Kevin Odeyemi" };
}

export default async function ProcessPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const piece = pieces.find((p) => p.slug === slug);
  if (!piece) notFound();
  const w = writeups[slug];
  const sections = w?.sections ?? [{ id: "soon", label: "Write-up coming soon" }];

  return (
    <div className="reading" style={{ maxWidth: 1240, margin: "0 auto", padding: "72px 32px 0", display: "flex", flexWrap: "wrap", gap: "48px 64px", alignItems: "flex-start" }}>
      <Chapters sections={sections} />

      <main style={{ flex: "999 1 480px", minWidth: 0, maxWidth: 560 }}>
        <header>
          <p style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>{piece.title} <span style={{ color: "#86868b", fontWeight: 400 }}>({piece.year})</span></p>
          <p style={{ margin: "6px 0 0", fontSize: 16, lineHeight: 1.5, color: "#6e6e73" }}>{piece.desc}{piece.builtFor ? ` Built for ${piece.builtFor}.` : ""}</p>
          <a href="https://github.com/kevinart-maker" style={{ display: "inline-flex", alignItems: "center", gap: 8, marginTop: 18, minHeight: 36, padding: "0 8px 0 14px", borderRadius: 999, background: "#f5f5f7", fontSize: 14, fontWeight: 500 }}>
            View the code
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#1d1d1f" /><path d="M9.5 14.5l5-5M10 9.5h4.5V14" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </header>

        {/* Hero: swap for a GIF of the piece when you have it */}
        <div style={{ marginTop: 40, aspectRatio: "16 / 10", background: "#f5f5f7", border: "1px solid #ececef", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden" }}>
          <div style={{ transform: "scale(1.2)" }}><Demo kind={piece.kind} live /></div>
        </div>

        {w ? w.body : (
          <section style={{ marginTop: 48, paddingBottom: 96 }}>
            <h2 id="soon" style={{ margin: "0 0 10px", fontSize: 15, fontWeight: 400, color: "#6e6e73" }}>Write-up coming soon</h2>
            <p style={{ margin: 0, fontSize: 16, lineHeight: 1.65 }}>The piece above is live, so have a play. The full breakdown is on its way.</p>
          </section>
        )}
      </main>

      <aside className="side-r">
        <nav aria-label="Other interactions" style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          {pieces.map((p) => {
            const cur = p.slug === slug;
            return (
              <Link key={p.slug} className="piece" href={`/interactions/${p.slug}`} aria-current={cur ? "page" : undefined} style={{ position: "relative", display: "block", paddingLeft: 22 }}>
                {cur && <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", left: 0, top: 2 }}><circle cx="12" cy="12" r="11" fill="#1d1d1f" /><path d="M10.5 8l4 4-4 4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                <span className="pt" style={{ display: "block", fontSize: 14, fontWeight: 500, color: cur ? "#1d1d1f" : "#424245" }}>{p.title}</span>
                <span className="pd" style={{ display: "block", marginTop: 2, fontSize: 14, lineHeight: 1.35, color: "#6e6e73" }}>{p.desc}</span>
              </Link>
            );
          })}
        </nav>
      </aside>
    </div>
  );
}
