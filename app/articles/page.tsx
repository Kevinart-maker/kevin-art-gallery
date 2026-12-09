import type { Metadata } from "next";
import Link from "next/link";
import SubPage from "@/components/SubPage";
import { articles } from "@/data/articles";

export const metadata: Metadata = {
  title: "Writing, Kevin Odeyemi",
  description: "Interactions, written up. Some of them you can play with as you read.",
};

export default function ArticlesPage() {
  return (
    <SubPage>
      <section style={{ paddingTop: 48, maxWidth: 640 }}>
        <h1 style={{ margin: 0, fontSize: 18, fontWeight: 500, letterSpacing: "-0.02em" }}>Writing</h1>
        <p style={{ margin: "6px 0 0", fontSize: 16, lineHeight: 1.5, color: "#6e6e73" }}>Interactions, written up. Some of them you can play with as you read.</p>
        <div style={{ marginTop: 40, borderTop: "1px solid #e5e5ea" }}>
          {articles.map((a) => (
            <Link key={a.slug} href={`/articles/${a.slug}`} className="row" style={{ color: "#1d1d1f" }}>
              <span style={{ fontWeight: 500 }}>{a.title}</span>
              <span style={{ color: "#6e6e73", whiteSpace: "nowrap" }}>{a.date}</span>
            </Link>
          ))}
        </div>
      </section>
    </SubPage>
  );
}
