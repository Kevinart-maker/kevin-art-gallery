"use client";

import { useLayoutEffect, useRef, useState } from "react";
import s from "./Passport.module.css";
import Loader from "./Loader";

export type Tone = "" | "ok" | "bad" | "warn";

const SHIELD = <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />;
const ICONS: Record<string, React.ReactNode> = {
  ok: <>{SHIELD}<path className={s.tk} d="M9 12l2 2 4-4" /></>,
  bad: <>{SHIELD}<path className={s.tk} d="M10 10l4 4M14 10l-4 4" /></>,
  warn: <><circle cx="12" cy="12" r="9" /><path className={s.tk} d="M12 7.5v5M12 16.2v.1" /></>,
};

type Item = { id: number; key: string; out: boolean };

/** Keeps the old item around just long enough to animate out. */
function useSwap(key: string) {
  const [items, setItems] = useState<Item[]>([{ id: 0, key, out: false }]);
  const n = useRef(0);
  const last = useRef(key);
  useLayoutEffect(() => {
    if (last.current === key) return;
    last.current = key;
    const id = ++n.current;
    setItems((xs) => [...xs.filter((x) => !x.out).map((x) => ({ ...x, out: true })), { id, key, out: false }]);
    const t = setTimeout(() => setItems((xs) => xs.filter((x) => !x.out)), 350);
    return () => clearTimeout(t);
  }, [key]);
  return items;
}

/** Text that morphs letter by letter, with the box sliding to the new width. */
export function Morph({ text }: { text: string }) {
  const items = useSwap(text);
  const box = useRef<HTMLSpanElement>(null);
  const [w, setW] = useState<number>();
  useLayoutEffect(() => {
    const el = box.current?.lastElementChild as HTMLElement | null;
    if (el) setW(el.offsetWidth);
  }, [items]);
  return (
    <span ref={box} className={s.morph} style={{ width: w }} aria-label={text}>
      {items.map((it) => (
        <span key={it.id} className={it.out ? s.out : undefined} aria-hidden="true">
          {[...it.key].map((ch, i) => (
            <i key={i} style={{ animationDelay: `${i * 24}ms` }}>{ch === " " ? " " : ch}</i>
          ))}
        </span>
      ))}
    </span>
  );
}

export default function Pill({ tone, text, busy, speed }: { tone: Tone; text: string; busy: boolean; speed: number }) {
  const iconKey = busy ? "busy" : ICONS[tone] ? tone : "none";
  const icons = useSwap(iconKey);
  return (
    <span className={`${s.pill} ${tone ? s[tone] : ""}`} role="status">
      <span className={`${s.pi} ${iconKey === "none" ? s.empty : ""}`}>
        {icons.map((it) => {
          const cls = it.out ? s.out : it.id ? s.in : undefined;
          if (it.key === "busy") return <Loader key={it.id} size={20} speed={speed} className={cls} />;
          if (it.key === "none") return null;
          return (
            <svg key={it.id} className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {ICONS[it.key]}
            </svg>
          );
        })}
      </span>
      <Morph text={text} />
    </span>
  );
}
