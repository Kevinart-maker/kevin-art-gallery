import { cn } from "@/lib/utils";

/*
 * Article typography. Same type as the rest of the site (Instrument Sans,
 * 16px body, black/white headings), with a longer line-height for reading.
 */

const slug = (n: React.ReactNode): string =>
  (Array.isArray(n) ? n.map(slug).join(" ") : typeof n === "string" || typeof n === "number" ? String(n) : "")
    .toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function H2({ children, id }: { children: React.ReactNode; id?: string }) {
  return (
    <h2 id={id ?? slug(children)} style={{ scrollMarginTop: 72 }} className="text-[18px] font-semibold font-sans mt-[48px] mb-[12px] tracking-[-0.01em]">
      {children}
    </h2>
  );
}

export function P({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("text-[16px] leading-[1.7] text-foreground font-sans mb-[16px]", className)}>
      {children}
    </p>
  );
}

export function Strong({ children }: { children: React.ReactNode }) {
  return <strong className="font-medium text-black dark:text-white">{children}</strong>;
}

export function UL({ children }: { children: React.ReactNode }) {
  return (
    <ul className="flex flex-col gap-[12px] mb-[16px] pl-[20px] list-disc marker:text-border text-[16px] leading-[1.7] font-sans">
      {children}
    </ul>
  );
}

export function OL({ children }: { children: React.ReactNode }) {
  return (
    <ol className="flex flex-col gap-[12px] mb-[16px] pl-[20px] list-decimal marker:text-foreground/60 text-[16px] leading-[1.7] font-sans">
      {children}
    </ol>
  );
}

export function LI({ children }: { children: React.ReactNode }) {
  return <li className="pl-[4px]">{children}</li>;
}

export function A({ href, children, underline }: { href: string; children: React.ReactNode; underline?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("font-medium text-black dark:text-white underline underline-offset-4 hover:opacity-80 transition-opacity", underline ? "decoration-current" : "decoration-border")}
    >
      {children}
    </a>
  );
}

/** A snippet with a caption underneath. Wide on desktop, full-bleed on phones. */
export function Figure({ children, caption }: { children: React.ReactNode; caption: React.ReactNode }) {
  return (
    <figure className="my-[32px] -mx-6 sm:mx-0">
      {children}
      <figcaption className="px-6 sm:px-0 mt-[12px] text-[14px] leading-[1.6] text-foreground opacity-80 font-sans">
        {caption}
      </figcaption>
    </figure>
  );
}

/**
 * Notes to self that must not ship. Rendered in `next dev` only, so the
 * production build never shows them.
 */
export function EditorNote({ children }: { children: React.ReactNode }) {
  if (process.env.NODE_ENV !== "development") return null;
  return (
    <aside className="my-[16px] rounded-[12px] border border-dashed border-amber-500/60 bg-amber-500/10 px-[16px] py-[12px] text-[14px] leading-[1.6] font-sans text-amber-900 dark:text-amber-200">
      <span className="font-semibold">Before publishing · </span>
      {children}
    </aside>
  );
}

/** A small source link after a claim, e.g. (GitHub). */
export function Cite({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="ml-[4px] inline-flex items-center rounded-[6px] border border-border px-[6px] text-[12px] leading-[18px] align-[1px] text-foreground/70 hover:text-black dark:hover:text-white transition-colors no-underline whitespace-nowrap"
    >
      {children}
    </a>
  );
}
