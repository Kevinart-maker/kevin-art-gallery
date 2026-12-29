import Link from "next/link";
import SelectedWork from "@/components/SelectedWork";
import ProfileHeader from "@/components/ProfileHeader";
import Footer from "@/components/Footer";
import SubscribeForm from "@/components/SubscribeForm";
import Stickman from "@/components/stickman/Stickman";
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
        <span key={i} style={{ display: "inline-block", marginRight: ".21em", color: x.c, animation: `rise .8s cubic-bezier(.2,.8,.2,1) ${i * 35}ms both` }}>{x.w}</span>
      ))}
    </>
  );
}

export default function Home() {
  return (
    <main style={{ position: "relative", overflowX: "clip" }}>
      <Stickman />
      <div className="home-wrap">
        <header style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", height: 88 }}>
          <nav className="home-nav">
            <a href="#work" style={{ color: "#6e6e73" }}>Work</a>
            <Link href="/articles" style={{ color: "#6e6e73" }}>Writing</Link>
            <Link href="/me" style={{ color: "#6e6e73" }}>Me</Link>
            <a href={site.bookCall} target="_blank" rel="noopener noreferrer" style={{ color: "#6e6e73" }}>Let&apos;s talk</a>
          </nav>
        </header>

        <SelectedWork>
          <ProfileHeader variant="home" />
          <h1 style={{ margin: 0, fontSize: 20, lineHeight: 1.42, fontWeight: 500, letterSpacing: "-0.024em" }}>
            <Words />
          </h1>
        </SelectedWork>

        <section className="cols low">
          <h2 data-solid="">Work</h2>
          <div className="col-main">
            {work.map((w) =>
              w.href ? (
                <Link key={w.name} href={w.href} className="row" style={{ color: "#1d1d1f" }}>
                  <span data-line="" style={{ fontWeight: 500 }}>{w.name}</span>
                  <span data-solid="" style={{ color: "#6e6e73" }}>{w.note}</span>
                </Link>
              ) : (
                <div key={w.name} className="row">
                  <span data-line="" style={{ fontWeight: 500 }}>{w.name}</span>
                  <span data-solid="" style={{ color: "#6e6e73" }}>{w.note}</span>
                </div>
              )
            )}
          </div>
        </section>

        <section id="writing" className="cols low">
          <h2 data-solid="">Writing</h2>
          <div className="col-main">
            {articles.map((a) => (
              <Link key={a.slug} href={`/articles/${a.slug}`} className="row" style={{ color: "#1d1d1f" }}><span data-line="" style={{ fontWeight: 500 }}>{a.title}</span><span data-solid="" style={{ color: "#6e6e73", whiteSpace: "nowrap" }}>{a.date}</span></Link>
            ))}
          </div>
        </section>

        <section className="cols low" style={{ paddingBottom: 80 }}>
          <h2 data-solid="">Newsletter</h2>
          <div className="col-main">
            <p style={{ margin: "8px 0 14px", fontSize: 15 }}><span data-line="" style={{ display: "inline-block" }}>Updates on my work, new posts and resources.</span></p>
            <SubscribeForm />
          </div>
        </section>

        <Footer />
      </div>
    </main>
  );
}
