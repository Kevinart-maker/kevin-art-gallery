import Link from "next/link";
import Gallery from "@/components/Gallery";
import Avatar from "@/components/Avatar";
import Footer from "@/components/Footer";
import { site, work, writing } from "@/lib/content";

function Words() {
  const words = [
    ...site.intro.split(" ").map((w) => ({ w, c: "#1d1d1f" })),
    ...site.introSoft.split(" ").map((w) => ({ w, c: "#6e6e73" })),
  ];
  return (
    <>
      {words.map((x, i) => (
        <span key={i} style={{ display: "inline-block", marginRight: ".26em", color: x.c, animation: `rise .8s cubic-bezier(.2,.8,.2,1) ${i * 35}ms both` }}>{x.w}</span>
      ))}
    </>
  );
}

export default function Home() {
  return (
    <main style={{ overflowX: "hidden" }}>
      <div className="wrap">
        <header style={{ display: "flex", justifyContent: "flex-end", padding: "24px 0" }}>
          <nav style={{ display: "flex", gap: 24, fontSize: 14 }}>
            <a href="#gallery" style={{ color: "#6e6e73" }}>Work</a>
            <a href="#writing" style={{ color: "#6e6e73" }}>Writing</a>
            <Link href="/me" style={{ color: "#6e6e73" }}>Me</Link>
            <a href={site.bookCall} style={{ color: "#6e6e73" }}>Let&apos;s talk</a>
          </nav>
        </header>

        <section style={{ padding: "72px 0 36px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20, animation: "fadein .8s ease both" }}>
            <Avatar />
            <div>
              <div style={{ fontSize: 15, fontWeight: 500 }}>{site.name}</div>
              <div style={{ marginTop: 1, fontSize: 14, color: "#6e6e73" }}>{site.role}</div>
            </div>
          </div>
          <h1 style={{ margin: 0, maxWidth: 520, fontSize: 18, lineHeight: 1.45, fontWeight: 500, letterSpacing: "-0.03em" }}>
            <Words />
          </h1>
        </section>
      </div>

      <Gallery />

      <div className="wrap">
        <section className="split">
          <h2>Work</h2>
          <div>
            {work.map((w) => (
              <div key={w.name} className="row"><span style={{ fontWeight: 500 }}>{w.name}</span><span style={{ color: "#6e6e73" }}>{w.note}</span></div>
            ))}
          </div>
        </section>

        <section id="writing" className="split">
          <h2>Writing</h2>
          <div>
            {writing.map((w) => (
              <a key={w.title} href={w.href} className="row"><span style={{ fontWeight: 500 }}>{w.title}</span><span style={{ color: "#6e6e73", whiteSpace: "nowrap" }}>{w.date}</span></a>
            ))}
          </div>
        </section>

        <section className="split" style={{ paddingBottom: 80 }}>
          <h2>Newsletter</h2>
          <div>
            <p style={{ margin: "8px 0 14px", fontSize: 15 }}>Updates on my work, new posts and resources.</p>
            <form style={{ position: "relative", maxWidth: 340 }} action="#">
              <label htmlFor="email" className="sr-only">Email</label>
              <input id="email" type="email" placeholder="you@email.com" style={{ width: "100%", height: 44, padding: "0 52px 0 16px", border: "none", borderRadius: 14, background: "#f5f5f7", fontSize: 15 }} />
              <button type="submit" aria-label="Subscribe" style={{ position: "absolute", right: 8, top: 8, width: 28, height: 28, border: "none", borderRadius: "50%", background: "#1d1d1f", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
              </button>
            </form>
          </div>
        </section>

        <Footer />
      </div>
    </main>
  );
}
