"use client";

import { useLayoutEffect, useRef, useState } from "react";

export type Crop = {
  /** Top-left of the part worth showing, in desktop pixels (the screenshots are 1280 wide). */
  x: number;
  y: number;
  /** How many desktop pixels across the box should show. Smaller = closer in. */
  span: number;
};

const DESKTOP = 1280;
const PAD = 28; // breathing room before the screen starts, like Linear's feature cards

/**
 * The card size every Tachy preview shares. On wide screens the card runs from the reading
 * column out to the right edge of the screen; the height follows the width, up to 700px.
 */
function useCardSize() {
  const slot = useRef<HTMLDivElement>(null);
  const [w, setW] = useState<number | null>(null);
  const [bleed, setBleed] = useState(0);
  useLayoutEffect(() => {
    const el = slot.current;
    if (!el) return;
    const measure = () => {
      const r = el.getBoundingClientRect();
      const wide = window.innerWidth >= 1080;
      const extra = wide ? Math.max(0, Math.min(window.innerWidth - 32, r.left + 1600) - r.right) : 0;
      setBleed(extra);
      setW(r.width + extra);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    window.addEventListener("resize", measure);
    return () => { ro.disconnect(); window.removeEventListener("resize", measure); };
  }, []);
  const height = w ? Math.round(Math.min(w * 10 / 16, 700)) : undefined;
  return { slot, w, bleed, height };
}

/** Any content (like the walkthrough video) in a card the same size as the screen crops. */
export function TachyCard({ children, label }: { children: React.ReactNode; label?: string }) {
  const { slot, w, bleed, height } = useCardSize();
  return (
    <div ref={slot} style={{ width: "100%" }}>
      <div
        aria-label={label}
        style={{ position: "relative", width: `calc(100% + ${bleed}px)`, height, aspectRatio: w ? undefined : "16 / 10", borderRadius: 16, overflow: "hidden", background: "#f5f5f7" }}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * A fixed-size window onto one Tachy screen, zoomed in on the part that matters.
 * Screenshots of the real app live in /public/tachy (1280 wide, saved at 2x).
 * The screen bleeds off the right and bottom edges and fades out.
 */
export function TachyCrop({ screen, title, crop }: { screen: string; title: string; crop: Crop }) {
  const { slot, w, bleed, height } = useCardSize();

  // crop.span is tuned for a ~900px card; a wider card shows more of the screen at the same zoom
  const base = 900;
  // ...but never so much that the app's own right edge shows: it should always run off the card
  const scale = w ? Math.max((Math.min(w, base) - PAD) / crop.span, (w - PAD) / (DESKTOP - crop.x) * 1.02) : 0;
  const fade = "linear-gradient(to right, #000 72%, transparent 98%), linear-gradient(to bottom, #000 70%, transparent 98%)";

  return (
    <div ref={slot} style={{ width: "100%" }}>
    <div
      role="img"
      aria-label={title}
      style={{ position: "relative", width: `calc(100% + ${bleed}px)`, height, aspectRatio: w ? undefined : "16 / 10", borderRadius: 16, overflow: "hidden", background: "#f5f5f7" }}
    >
      {w !== null && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute", left: PAD, top: PAD, right: 0, bottom: 0, overflow: "hidden",
            WebkitMaskImage: fade, maskImage: fade, WebkitMaskComposite: "source-in", maskComposite: "intersect",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/tachy/${screen}.webp`}
            alt=""
            decoding="async"
            draggable={false}
            style={{
              width: DESKTOP, maxWidth: "none", height: "auto", display: "block", pointerEvents: "none",
              borderTopLeftRadius: 12 / scale,
              transform: `scale(${scale}) translate(${-crop.x}px, ${-crop.y}px)`,
              transformOrigin: "top left",
              boxShadow: "0 1px 2px rgba(0,0,0,.06), 0 16px 48px rgba(0,0,0,.10)",
            }}
          />
        </div>
      )}
    </div>
    </div>
  );
}
