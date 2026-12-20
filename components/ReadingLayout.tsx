import Link from "next/link";
import Chapters from "./process/Chapters";

export type OtherItem = { href: string; title: string; desc?: string; current?: boolean };

/**
 * Same layout as the interaction breakdowns: chapters on the left (built from the page's
 * headings), the content in the middle, and other items on the right. With only one item,
 * there's no right column and the content takes the space. `othersAtEnd` puts the list
 * after the content instead, for pages whose figures run out to the right edge.
 */
export default function ReadingLayout({
  children,
  back,
  others = [],
  othersLabel = "More",
  othersAtEnd = false,
}: {
  children: React.ReactNode;
  back: { href: string; label: string };
  others?: OtherItem[];
  othersLabel?: string;
  othersAtEnd?: boolean;
}) {
  const hasOthers = others.length > 1;
  const showRight = hasOthers && !othersAtEnd;
  const list = (
    <nav aria-label={othersLabel} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      {others.map((o) => (
        <Link key={o.href} className="piece" href={o.href} aria-current={o.current ? "page" : undefined} style={{ position: "relative", display: "block", paddingLeft: 22 }}>
          {o.current && <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" style={{ position: "absolute", left: 0, top: 2 }}><circle cx="12" cy="12" r="11" fill="#1d1d1f" /><path d="M10.5 8l4 4-4 4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          <span className="pt" style={{ display: "block", fontSize: 14, fontWeight: 500, color: o.current ? "#1d1d1f" : "#424245" }}>{o.title}</span>
          {o.desc && <span className="pd" style={{ display: "block", marginTop: 2, fontSize: 14, lineHeight: 1.35, color: "#6e6e73" }}>{o.desc}</span>}
        </Link>
      ))}
    </nav>
  );
  return (
    <div className="reading" style={{ maxWidth: 1240, margin: "0 auto", padding: "72px 32px 0", display: "flex", flexWrap: "wrap", gap: "48px 64px", alignItems: "flex-start" }}>
      <Chapters back={back} />

      <main data-chapters style={{ flex: "999 1 480px", minWidth: 0, maxWidth: showRight ? 560 : 900, paddingBottom: 96 }}>
        {children}
        {hasOthers && othersAtEnd && <div style={{ marginTop: 80, maxWidth: 420 }}>{list}</div>}
      </main>

      {showRight && (
        <aside className="side-r">
          {list}
        </aside>
      )}
    </div>
  );
}
