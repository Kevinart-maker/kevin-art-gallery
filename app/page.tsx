import Link from "next/link";
import Gallery from "@/components/Gallery";
import Avatar from "@/components/Avatar";
import Footer from "@/components/Footer";
import SubscribeForm from "@/components/SubscribeForm";
import { site, work } from "@/lib/content";
import { articles } from "@/data/articles";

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
            <Link href="/articles" style={{ color: "#6e6e73" }}>Writing</Link>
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
          <h1 style={{ margin: 0, maxWidth: 520, fontSize: 18, lineHeight: 1.45, fontWeight: 500, letterSpacing: "-0.02em" }}>
            <Words />
          </h1>
        </section>
      </div>

      <Gallery />

      <div className="wrap">
        <section className="split">
          <h2>Work</h2>
          <div>
            {work.map((w) =>
              w.href ? (
                <Link key={w.name} href={w.href} className="row" style={{ color: "#1d1d1f" }}>
                  <span style={{ fontWeight: 500 }}>{w.name}</span>
                  <span style={{ color: "#6e6e73" }}>{w.note}</span>
                </Link>
              ) : (
                <div key={w.name} className="row">
                  <span style={{ fontWeight: 500 }}>{w.name}</span>
                  <span style={{ color: "#6e6e73" }}>{w.note}</span>
                </div>
              )
            )}
          </div>
        </section>

        <section id="writing" className="split">
          <h2>Writing</h2>
          <div>
            {articles.map((a) => (
              <Link key={a.slug} href={`/articles/${a.slug}`} className="row" style={{ color: "#1d1d1f" }}><span style={{ fontWeight: 500 }}>{a.title}</span><span style={{ color: "#6e6e73", whiteSpace: "nowrap" }}>{a.date}</span></Link>
            ))}
          </div>
        </section>

        <section className="split" style={{ paddingBottom: 80 }}>
          <h2>Newsletter</h2>
          <div>
            <p style={{ margin: "8px 0 14px", fontSize: 15 }}>Updates on my work, new posts and resources.</p>
            <SubscribeForm />
          </div>
        </section>

        <Footer />
      </div>
    </main>
  );
}
