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

/** Under the projects, in the same column, so the intro stays beside it to the end of the page. */
function Rest() {
  return (
    <div className="rest">
      <section>
        <h2 data-solid="">Work</h2>
        <div className="jobs">
          {work.map((w) => {
            const line = <><span data-line="" style={{ fontWeight: 500 }}>{w.name}</span><span data-solid="" style={{ color: "#6e6e73" }}>{w.note}</span></>;
            return w.href ? <Link key={w.name} href={w.href} className="row">{line}</Link> : <div key={w.name} className="row">{line}</div>;
          })}
        </div>
      </section>

      <section id="writing">
        <h2 data-solid="">Writing</h2>
        <div className="posts">
          {articles.map((a) => (
            <Link key={a.slug} href={`/articles/${a.slug}`} className="post">
              <span className="post-page" data-solid="" aria-hidden="true"><i /><i /><i /></span>
              <span>
                <span style={{ display: "block", fontWeight: 500 }}><span data-line="">{a.title}</span></span>
                <time dateTime={a.dateISO} style={{ display: "block", fontSize: 14, color: "#6e6e73" }}><span data-line="">{a.date}</span></time>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 data-solid="">Newsletter</h2>
        <p style={{ margin: "0 0 14px", fontSize: 15 }}><span data-line="" style={{ display: "inline-block" }}>Updates on my work, new posts and resources.</span></p>
        <SubscribeForm />
      </section>
    </div>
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

        <SelectedWork after={<Rest />}>
          <ProfileHeader variant="home" />
          <h1 style={{ margin: 0, fontSize: 20, lineHeight: 1.42, fontWeight: 500, letterSpacing: "-0.024em" }}>
            <Words />
          </h1>
        </SelectedWork>

        <Footer />
      </div>
    </main>
  );
}
