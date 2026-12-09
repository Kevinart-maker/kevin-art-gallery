"use client";

import { useLayoutEffect, useRef, useState } from "react";

/**
 * Shows one Tachy demo screen in an iframe. On wide containers it renders the
 * desktop app at a fixed size and scales it down to fit; on narrow ones it
 * renders at the container's own width, so phones see Tachy's mobile layout.
 */
export function TachyFrame({ screen, title, height = 800 }: { screen: string; title: string; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const DESKTOP = 1280;
  const mobile = width !== null && width < 640;
  const frameWidth = mobile ? width! : DESKTOP;
  const frameHeight = mobile ? 700 : height;
  const scale = width === null ? 1 : mobile ? 1 : width / DESKTOP;

  return (
    <div
      ref={ref}
      className="w-full overflow-hidden rounded-[12px] border border-border bg-[#E4E4E4]"
      style={{ height: width === null ? undefined : frameHeight * scale, aspectRatio: width === null ? `${DESKTOP} / ${height}` : undefined }}
    >
      {width !== null && (
        <iframe
          src={`/projects/tachy/demo/${screen}`}
          title={title}
          loading="lazy"
          style={{
            width: frameWidth,
            height: frameHeight,
            border: 0,
            display: "block",
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
        />
      )}
    </div>
  );
}
