"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * An interaction embedded in an article.
 *
 * - The iframe is only mounted while the frame is near the viewport, so it
 *   loads lazily and stops rendering (WebGL, audio, rAF) once it is scrolled
 *   well out of view.
 * - The height is fixed, so nothing jumps when it loads.
 * - Sound starts off. The toggle tells the embed via postMessage; the embed
 *   decides when it can actually start audio (it needs a tap inside itself).
 * - Reduced motion needs nothing here: the embedded pages read
 *   `prefers-reduced-motion` themselves, and iframes inherit it.
 *
 * Embed contract (implemented on the embedded site):
 *   URL:      ?embed=1&sound=0
 *   Messages: { source: "kevin-article", type: "sound", on: boolean }
 */

type LiveFrameProps = {
  src: string;
  title: string;
  /** Plain link to the full page, opened in a new tab. */
  fullUrl: string;
  /** Extra space kept mounted around the viewport. */
  margin?: string;
};

const BG = "#181818"; // the embedded pages' own background, so there's no flash

export function LiveFrame({ src, title, fullUrl, margin = "400px 0px" }: LiveFrameProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [run, setRun] = useState(0); // bump to restart

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setNear(entry.isIntersecting);
        if (!entry.isIntersecting) setLoaded(false);
      },
      { rootMargin: margin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [margin]);

  const post = (msg: Record<string, unknown>) => {
    frameRef.current?.contentWindow?.postMessage({ source: "kevin-article", ...msg }, new URL(src).origin);
  };

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    post({ type: "sound", on: next });
  };

  const restart = () => {
    setLoaded(false);
    setRun((r) => r + 1);
  };

  const url = new URL(src);
  url.searchParams.set("embed", "1");
  url.searchParams.set("sound", "0"); // fixed, so toggling never reloads the frame

  return (
    <div className="rounded-[16px] overflow-hidden border border-border">
      <div
        ref={wrapRef}
        className="relative w-full h-[560px] sm:h-[500px]"
        style={{ background: BG }}
      >
        {near && (
          <iframe
            // Remounts on restart. Sound state is sent after each load.
            key={run}
            ref={frameRef}
            src={url.toString()}
            title={title}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            onLoad={() => {
              setLoaded(true);
              post({ type: "sound", on: soundOn });
            }}
            className={cn(
              "absolute inset-0 w-full h-full border-0 transition-opacity duration-500",
              loaded ? "opacity-100" : "opacity-0"
            )}
          />
        )}
        {!loaded && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <span className="font-sans text-[14px] text-white/50">Loading {title.toLowerCase()}…</span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-[4px] px-[6px] sm:px-[8px] h-[44px] bg-black/5 dark:bg-white/5 border-t border-border">
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={soundOn}
          aria-label={soundOn ? "Turn sound off" : "Turn sound on"}
          className="inline-flex items-center gap-[6px] h-[32px] px-[8px] sm:px-[10px] rounded-[16px] font-sans text-[13px] text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          {soundOn ? "Sound on" : "Sound off"}
        </button>
        <button
          type="button"
          onClick={restart}
          aria-label="Restart"
          className="inline-flex items-center gap-[6px] h-[32px] px-[8px] sm:px-[10px] rounded-[16px] font-sans text-[13px] text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap"
        >
          <RotateCcw size={15} />
          Restart
        </button>
        <a
          href={fullUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-[4px] h-[32px] px-[8px] sm:px-[10px] rounded-[16px] font-sans text-[13px] text-foreground hover:bg-black/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
        >
          <span className="sm:hidden">Open</span>
          <span className="hidden sm:inline">Open full screen</span>
          <ArrowUpRight size={15} />
        </a>
      </div>
    </div>
  );
}
