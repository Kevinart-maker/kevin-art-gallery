"use client";

import { useEffect, useRef, useState } from "react";
import { Stickman as Figure, findSpot, stillPlease, type Spot } from "./figure";
import { sound } from "./sound";
import s from "./Stickman.module.css";

// Remembers whether he should stay home. Some browsers block storage, so nothing relies on it.
const KEY = "kevin.stickman-mode";
const recall = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const remember = (v: string) => { try { localStorage.setItem(KEY, v); } catch {} };

/** How long you have to stop scrolling before he moves. */
const SETTLE = 700;
let mounts = 0;

/**
 * A guitar-playing stickman who lives in the homepage nav.
 * Scroll him out of view and he leaps to the third from last line on screen.
 * Tap him to keep him home. The speaker next to him plays his song.
 * Put it first inside a position: relative <main>, and mark lines he can stand by with data-line.
 */
export default function Stickman() {
  const perch = useRef<HTMLSpanElement>(null), wrap = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null);
  const trail = useRef<SVGPathElement>(null), tip = useRef<HTMLSpanElement>(null), words = useRef<HTMLSpanElement>(null), me = useRef<HTMLButtonElement>(null);
  const figure = useRef<Figure | null>(null);
  const [on, setOn] = useState(() => sound.wanted);

  const toggleSound = () => {
    const v = !on;
    setOn(v);
    sound.wanted = v;
    if (v) { sound.set(true); void figure.current?.play(); }
    else { figure.current?.hush(); sound.set(false); }
  };

  useEffect(() => {
    const root = wrap.current!.closest("main")!, btn = me.current!, bubble = tip.current!, still = stillPlease();
    const nav = root.querySelector<HTMLElement>(".home-nav");
    const stop = new AbortController(), { signal } = stop;
    let at = "nav", lastTop = 0, stillFor = 0, dirty = false, moved = false, told = false;
    let roam = recall() !== "stay", tipT = 0, hintT = 0;
    mounts++; // coming back quickly shouldn't get cut off by the last page's clean up
    if (sound.wanted) sound.set(true); // back from another page with sound left on: the clicks return, the song waits to be asked

    /* what he says */
    const offer = () => {
      btn.setAttribute("aria-label", roam ? (at === "nav" ? "Keep the stickman in the navbar" : "Send the stickman home") : "Let the stickman jump around");
      return roam ? (at === "nav" ? "Tap to keep me here" : "Tap to send me home") : "Tap to let me jump";
    };
    const hide = () => { clearTimeout(tipT); delete bubble.dataset.show; };
    const say = (text: string, ms = 0) => {
      clearTimeout(tipT);
      words.current!.textContent = text;
      bubble.dataset.at = at === "nav" ? "nav" : man.x + bubble.offsetWidth + 16 > root.clientWidth ? "left" : "right";
      bubble.toggleAttribute("data-low", man.sat);
      bubble.dataset.show = "";
      if (ms) tipT = window.setTimeout(hide, ms);
    };

    const man = new Figure(wrap.current!, svg.current!, trail.current!, (phase) => {
      if (phase === "air") hide();
      if (phase !== "idle") return;
      offer();
      if (!told && roam && at !== "nav") { told = true; hintT = window.setTimeout(() => say("Tap me and I won’t jump", 5500), 250); }
    });
    figure.current = man;

    /* where he goes */
    const home = () => { const a = perch.current!.getBoundingClientRect(), b = root.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top }; };
    const scrolled = () => Math.max(0, -root.getBoundingClientRect().top);
    const leapTo = (key: string, x: number, y: number, line: HTMLElement | null) => {
      // if he's been scrolled out of view, he drops back in from the edge of the screen
      const t = scrolled(), h = window.innerHeight, below = man.y > t + h + 60;
      if (man.y < t - 30) man.y = t - 20; else if (below) man.y = t + h + 50;
      if (man.leap(x, y, { line, hidden: below, over: key === "nav" ? 48 : undefined, rise: man.y - t < 70 ? 16 : undefined })) at = key;
    };
    const goHome = () => { const q = home(); leapTo("nav", q.x, q.y, nav); };
    const goTo = (q: Spot) => leapTo(q.key, q.x, q.y, q.el.tagName === "H1" ? null : q.el);
    const look = () => { dirty = true; moved = true; stillFor = 0; };

    const start = home();
    man.place(start.x, start.y);
    if (scrolled() > 24) dirty = true;
    offer();
    man.start();

    const watch = setInterval(() => {
      const t = scrolled();
      if (Math.abs(t - lastTop) > 1) { stillFor = 0; dirty = true; } else stillFor += 50;
      lastTop = t;
      if (man.busy) return;
      if (at === "nav") { const q = home(); if (Math.abs(q.x - man.x) > 0.5 || Math.abs(q.y - man.y) > 0.5) man.place(q.x, q.y); }
      if (still || document.body.style.overflow === "hidden") return; // reduced motion, or a story is open
      if (!roam) { if (at !== "nav") goHome(); return; }
      if (!dirty || stillFor < SETTLE) return;
      dirty = false;
      if (t < 24) { if (at !== "nav") goHome(); return; }
      const y = man.y - t, inView = y > 64 && y < window.innerHeight - 8;
      if (inView && at && !(moved && at.startsWith("caption"))) return; // still in view, so leave him be
      moved = false;
      const q = findSpot(root);
      if (q) goTo(q);
    }, 50);

    /* the page changing under him */
    let width = root.clientWidth;
    window.addEventListener("resize", () => { if (root.clientWidth === width) return; width = root.clientWidth; if (at !== "nav") { at = ""; look(); } }, { signal });
    const caption = root.querySelector("[data-caption]");
    const swaps = new MutationObserver(look);
    if (caption) swaps.observe(caption, { childList: true, characterData: true, subtree: true });

    /* tapping him */
    btn.addEventListener("click", () => {
      if (man.busy) return;
      clearTimeout(hintT);
      roam = !roam; told = true;
      remember(roam ? "roam" : "stay");
      man.wake();
      if (roam) { say("Jumping again", 1500); look(); stillFor = SETTLE; if (scrolled() < 24) man.leap(man.x, man.y, { rise: 14 }); }
      else if (at === "nav") say("I’ll stay here", 2000);
      else { hide(); goHome(); if (scrolled() < 40) hintT = window.setTimeout(() => say("I’ll stay here", 2000), 1500); }
      offer();
    }, { signal });
    bubble.addEventListener("click", () => btn.click(), { signal });
    btn.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !man.busy) say(offer()); }, { signal });
    btn.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") hide(); }, { signal });
    btn.addEventListener("focus", () => { if (btn.matches(":focus-visible")) say(offer()); }, { signal });
    btn.addEventListener("blur", hide, { signal });

    // switching tabs stops the music
    document.addEventListener("visibilitychange", () => { if (document.hidden) man.hush(); }, { signal });
    // mix the song once the page has settled, so the first tap plays straight away
    const warm = window.setTimeout(() => sound.warm(), 2000);

    return () => {
      stop.abort(); swaps.disconnect(); man.stop(); figure.current = null;
      clearInterval(watch); clearTimeout(warm); clearTimeout(tipT); clearTimeout(hintT);
      // only the homepage makes sound, so leaving pauses it. The short wait lets the "open" sound finish.
      const m = mounts;
      setTimeout(() => { if (m === mounts) sound.set(false); }, 400);
    };
  }, []);

  return (
    <>
      <div className={`wrap ${s.bar}`}>
        <span ref={perch} className={s.perch} />
        <button className={s.mute} aria-pressed={on} aria-label={on ? "Turn sound off" : "Turn sound on"} onPointerEnter={() => sound.warm()} onClick={toggleSound}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ overflow: "visible" }}>
            <path d="M11 5L6.5 9H3v6h3.5L11 19z" />
            <path className={s.wave} pathLength="1" d="M15 9.2a4 4 0 0 1 0 5.6" />
            <path className={`${s.wave} ${s.wave2}`} pathLength="1" d="M18 6.2a8.2 8.2 0 0 1 0 11.6" />
            <path className={s.cross} d="M16 9.5l5 5M21 9.5l-5 5" />
          </svg>
        </button>
      </div>
      <svg aria-hidden="true" width="100%" height="100%" className={s.trail}>
        <path ref={trail} d="" fill="none" stroke="#d2d2d7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div ref={wrap} className={s.man}>
        <Body ref={svg} />
        <button ref={me} className={s.tap} />
        <span ref={tip} data-at="right" aria-hidden="true" className={s.tip}><span ref={words} /><span className={s.arrow} /></span>
      </div>
    </>
  );
}

const Quaver = () => <path data-note="" d="M0 0V-7c.4 1.8 3 1.8 2.6 4M0 0a1.6 1.3 0 1 1 -.1 -.4" style={{ opacity: 0 }} />;
const Beamed = () => <path data-note="" d="M0 0V-7l4.5 -1.2V-1.4M0 0a1.6 1.3 0 1 1 -.1 -.4M4.5 -1.4a1.6 1.3 0 1 1 -.1 -.4" style={{ opacity: 0 }} />;

/** The drawing. figure.ts fills in the limbs, so the empty paths here are placeholders. */
function Body({ ref }: { ref: React.Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} viewBox="-32 -58 64 64" width="64" height="64" aria-hidden="true" className={s.body}>
      <ellipse data-p="shadow" cx="0" cy="1.4" rx="10" ry="1.3" fill="#1d1d1f" fillOpacity=".1" />
      <g data-p="dust" fill="none" stroke="#86868b" strokeWidth="1.6" strokeLinecap="round" style={{ opacity: 0 }}><path d="M-13 -1.5l-5 -1.5M-11 -5l-4 -4M13 -1.5l5 -1.5M11 -5l4 -4" /></g>
      <g data-p="all" fill="none" stroke="#1d1d1f" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
        <path data-p="legB" /><path data-p="legF" /><path data-p="body" />
        <g data-p="head">
          <circle r="6.6" fill="#fff" strokeWidth="1.9" />
          <path d="M-4.6 -1.3H6.4" strokeWidth="1.1" />
          <rect x="-1.9" y="-1.8" width="3.6" height="3" rx="1.1" fill="#1d1d1f" strokeWidth=".6" />
          <rect x="3" y="-1.8" width="3.4" height="3" rx="1.1" fill="#1d1d1f" strokeWidth=".6" />
          <path data-p="mouth" strokeWidth="1.1" />
        </g>
        <path data-p="armB" />
        <g data-p="guitar">
          <path d="M4 0.2H19" strokeWidth="1.9" />
          <path d="M18.6 -1.3L23 -2.2L22.4 1.2L18.6 1.5Z" fill="#1d1d1f" strokeWidth="1" />
          <path d="M6.6 -4.6C4.4 -2.4 2.4 -3.4 0.6 -4C-3 -5.6 -7 -4 -7 0.4C-7 4.8 -3 6.2 0.6 4.6C2.4 3.8 4 3 6 4.6C6.6 3 5.6 1.8 5.4 0.4C5.4 -1.2 6.4 -2.8 6.6 -4.6Z" fill="#aeaeb2" strokeWidth="1.5" />
          <path d="M-3.4 -1.4V2" strokeWidth="1.1" />
        </g>
        <path data-p="armF" />
      </g>
      <g fill="none" stroke="#1d1d1f" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><Beamed /><Quaver /><Beamed /><Quaver /></g>
    </svg>
  );
}
