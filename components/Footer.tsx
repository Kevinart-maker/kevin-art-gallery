import { site } from "@/lib/content";

export default function Footer() {
  return (
    <footer style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, padding: "24px 0 36px", borderTop: "1px solid #e5e5ea", fontSize: 13, color: "#6e6e73" }}>
      <span>© 2026 {site.name}</span>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 20 }}>
        <a href="https://x.com/odeyemikevin" style={{ color: "#6e6e73" }}>X</a>
        <a href="https://github.com/kevinart-maker" style={{ color: "#6e6e73" }}>GitHub</a>
        <a href={`mailto:${site.email}`} style={{ color: "#6e6e73" }}>{site.email}</a>
      </div>
    </footer>
  );
}
