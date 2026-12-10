"use client";

import { useLayoutEffect, useRef, useState } from "react";

export type Crop = {
  /** Top-left of the part worth showing, in desktop pixels (the app renders 1280 wide). */
  x: number;
  y: number;
  /** How many desktop pixels across the box should show. Smaller = closer in. */
  span: number;
};

const DESKTOP = 1280;
const PAD = 28; // breathing room before the screen starts, like Linear's feature cards

/**
 * A fixed-size window onto one Tachy screen, zoomed in on the part that matters.
 * The real UI runs in an iframe, but it's static here: no clicks, no focus.
 * The screen bleeds off the right and bottom edges and fades out.
 */
export function TachyCrop({ screen, title, crop, renderHeight = 1100 }: { screen: string; title: string; crop: Crop; renderHeight?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [w, setW] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const scale = w ? (w - PAD) / crop.span : 0;
  const fade = "linear-gradient(to right, #000 72%, transparent 98%), linear-gradient(to bottom, #000 70%, transparent 98%)";

  return (
    <div
      ref={ref}
      role="img"
      aria-label={title}
      style={{ position: "relative", width: "100%", aspectRatio: "16 / 10", borderRadius: 16, overflow: "hidden", background: "#f5f5f7" }}
    >
      {w !== null && (
        <div
          aria-hidden="true"
          style={{
            position: "absolute", left: PAD, top: PAD, right: 0, bottom: 0, overflow: "hidden",
            WebkitMaskImage: fade, maskImage: fade, WebkitMaskComposite: "source-in", maskComposite: "intersect",
          }}
        >
          <iframe
            src={`/projects/tachy/demo/${screen}`}
            title={title}
            loading="lazy"
            tabIndex={-1}
            style={{
              width: DESKTOP, height: renderHeight, border: 0, display: "block", pointerEvents: "none",
              borderTopLeftRadius: 12 / scale,
              transform: `scale(${scale}) translate(${-crop.x}px, ${-crop.y}px)`,
              transformOrigin: "top left",
              boxShadow: "0 1px 2px rgba(0,0,0,.06), 0 16px 48px rgba(0,0,0,.10)",
            }}
          />
        </div>
      )}
    </div>
  );
}
