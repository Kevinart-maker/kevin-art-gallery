import Link from "next/link";
import Footer from "./Footer";

/** Shell for article and case-study pages: back link, a reading column, footer. */
export default function SubPage({ children, back = { href: "/", label: "Home" } }: { children: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="wrap" style={{ maxWidth: 880 }}>
      <header style={{ padding: "24px 0" }}>
        <Link href={back.href} style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 44, fontSize: 14, color: "#6e6e73" }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6" /></svg>
          {back.label}
        </Link>
      </header>
      <div style={{ paddingBottom: 96 }}>{children}</div>
      <Footer />
    </div>
  );
}
