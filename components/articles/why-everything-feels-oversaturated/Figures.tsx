"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import s from "./Figures.module.css";

const ease = (x: number) => 1 - Math.pow(1 - x, 3);
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const seeded = (n: number) => { const x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); };

/* ---------------------------------------------------------------- Fig. 1: the majority illusion */

type Node = { id: number; x: number; y: number; r: number; hub: boolean };

const NET = (() => {
  const nodes: Node[] = [
    { id: 0, x: 240, y: 96, r: 15, hub: true },
    { id: 1, x: 164, y: 196, r: 15, hub: true },
    { id: 2, x: 316, y: 196, r: 15, hub: true },
  ];
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 11;
    nodes.push({ id: 3 + i, x: 240 + 208 * Math.cos(a), y: 152 + 124 * Math.sin(a), r: 10, hub: false });
  }
  // Everyone follows two of the popular accounts, and some follow a neighbour too.
  const edges: [number, number][] = [];
  for (let i = 0; i < 11; i++) {
    edges.push([3 + i, i % 3], [3 + i, (i + 1) % 3]);
    if (i % 2 === 0) edges.push([3 + i, 3 + ((i + 1) % 11)]);
  }
  const adj = nodes.map((n) => edges.filter((e) => e.includes(n.id)).map((e) => (e[0] === n.id ? e[1] : e[0])));
  return { nodes, edges, adj };
})();

const POSTING = [0, 1, 2]; // the three popular accounts
const DURATION = 3200;

/** Plays once, the first time the figure scrolls into view. */
function usePlayOnView(duration: number) {
  const ref = useRef<HTMLElement>(null);
  const [t, setT] = useState(0);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setT(1); return; }
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now() + 300;
      const loop = (now: number) => {
        const v = clamp((now - start) / duration);
        setT(v);
        if (v < 1) raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }, { threshold: 0.5 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [duration]);
  return { ref, t };
}

export function MajorityFigure() {
  const { ref, t } = usePlayOnView(DURATION);

  const view = useMemo(() => NET.nodes.map((n) => {
    const nb = NET.adj[n.id];
    const k = nb.filter((x) => POSTING.includes(x)).length;
    return { k, d: nb.length, posts: POSTING.includes(n.id), fooled: !POSTING.includes(n.id) && k / nb.length > 0.5 };
  }), []);
  const fooledCount = view.filter((v) => v.fooled).length;

  // phases: posters light up, posts travel, rings fill, the sentence appears
  const lit = ease(clamp(t / 0.12));
  const travel = clamp((t - 0.12) / 0.43);
  const ring = clamp((t - 0.55) / 0.3);
  const done = t >= 0.85;

  return (
    <figure className={s.root} ref={ref}>
      <div className={s.frame}>
        <div className={s.card}>
          <svg className={s.net} viewBox="0 0 480 300" role="img" aria-label={`3 people post about AI agents. ${fooledCount} people think everyone does.`}>
            {NET.edges.map(([a, b], i) => {
              const A = NET.nodes[a], B = NET.nodes[b];
              return <line key={i} x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="#e5e5ea" strokeWidth={1.5} />;
            })}

            {travel > 0 && travel < 1 && NET.edges.flatMap(([a, b], i) => {
              const from = POSTING.includes(a) ? a : POSTING.includes(b) ? b : null;
              if (from == null) return [];
              const to = from === a ? b : a;
              const u = ease(clamp((travel - seeded(i) * 0.3) / 0.7));
              if (u <= 0 || u >= 1) return [];
              const A = NET.nodes[from], B = NET.nodes[to];
              return [<circle key={`p${i}`} cx={A.x + (B.x - A.x) * u} cy={A.y + (B.y - A.y) * u} r={3.2} fill="#1d1d1f" opacity={1 - u * 0.4} />];
            })}

            {NET.nodes.map((n) => <circle key={`b${n.id}`} cx={n.x} cy={n.y} r={n.r + 6.5} fill="#fff" />)}

            {NET.nodes.map((n) => {
              const v = view[n.id];
              const R = n.r + 5, C = 2 * Math.PI * R;
              const ink = (c: number) => Math.round(255 - (255 - c) * lit);
              const body = v.posts ? `rgb(${ink(29)},${ink(29)},${ink(31)})` : v.fooled && done ? "#ffefd6" : "#fff";
              return (
                <g key={n.id}>
                  {!v.posts && <circle cx={n.x} cy={n.y} r={R} fill="none" stroke="#f0f0f2" strokeWidth={3} />}
                  {!v.posts && ring > 0 && (
                    <circle cx={n.x} cy={n.y} r={R} fill="none" stroke={v.fooled ? "#ff9f0a" : "#aeaeb2"} strokeWidth={3} strokeLinecap="round"
                      strokeDasharray={`${C * (v.k / v.d) * ease(ring)} ${C}`} transform={`rotate(-90 ${n.x} ${n.y})`} />
                  )}
                  <circle cx={n.x} cy={n.y} r={n.r} fill={body} stroke={v.posts ? "#1d1d1f" : "#d2d2d7"} strokeWidth={1.5} style={{ transition: "fill .35s" }} />
                </g>
              );
            })}
          </svg>

          <p className={s.line} style={{ opacity: done ? 1 : 0, transform: done ? "none" : "translateY(6px)" }}>
            <b>3 people</b> post about AI agents. <b className={s.amber}>{fooledCount} people</b> now think everyone does.
          </p>
        </div>
      </div>
      <figcaption className={s.cap}>Fig. 1: A few popular accounts can make anything look like it&apos;s everywhere.</figcaption>
    </figure>
  );
}

/* ---------------------------------------------------------------- Fig. 2: the loud few */

const HEAVY = new Set([3, 17, 22, 38, 41, 56, 64, 79, 85, 92]);

export function LoudFewFigure() {
  const [mode, setMode] = useState<"people" | "posts">("people");
  const ref = useRef<HTMLElement>(null);
  const touched = useRef(false);

  // The first time it scrolls into view, it flips on its own so you see the change.
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !touched.current) {
        timer = window.setTimeout(() => { if (!touched.current) setMode("posts"); }, 1100);
        io.disconnect();
      }
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(timer); };
  }, []);

  const pick = (m: "people" | "posts") => { touched.current = true; setMode(m); };
  const posts = mode === "posts";
  // Sized by area: the loud 10 take about 80% of the space, like Pew's numbers.
  const scale = (heavy: boolean) => (posts ? (heavy ? 1 : 2.3 / 14) : 8 / 14);
  const share = posts ? 80 : 10;

  return (
    <figure className={s.root} ref={ref}>
      <div className={s.frame}>
        <div className={`${s.ctl} ${s.center}`}>
          <div className={s.seg} role="group" aria-label="Size each person by">
            <button aria-pressed={!posts} onClick={() => pick("people")}>Everyone</button>
            <button aria-pressed={posts} onClick={() => pick("posts")}>What you hear</button>
          </div>
        </div>
        <div className={s.card}>
          <svg className={s.dots} viewBox="0 0 320 320" role="img" aria-label={posts ? "The 10 loudest people take up most of the space" : "100 people, all the same size"}>
            {Array.from({ length: 100 }, (_, i) => {
              const heavy = HEAVY.has(i);
              return (
                <circle
                  key={i}
                  className={s.dot}
                  cx={16 + 32 * (i % 10)} cy={16 + 32 * Math.floor(i / 10)} r={14}
                  fill={heavy ? "#1d1d1f" : posts ? "#aeaeb2" : "#d2d2d7"}
                  style={{ transform: `scale(${scale(heavy)})`, transitionDelay: `${Math.round(seeded(i + 7) * 220)}ms` }}
                />
              );
            })}
          </svg>
          <div className={s.bars}>
            <div className={s.bar}>
              <div><span>{posts ? "Share of tweets from the loudest 10%" : "Share of people who are the loudest 10%"}</span><b>{share}%</b></div>
              <div className={s.track}><i style={{ width: `${share}%` }} /></div>
            </div>
          </div>
        </div>
      </div>
      <figcaption className={s.cap}>Fig. 2: The same 100 people, sized by how much you hear from them. Shares from Pew&apos;s data on US adults on Twitter.</figcaption>
    </figure>
  );
}

/* ---------------------------------------------------------------- Fig. 3: guess the share */

const AVG_GUESS = 43;
const REAL = [3, 7] as const;

export function GuessFigure() {
  const [guess, setGuess] = useState(25);
  const [shown, setShown] = useState(false);
  const [n, setN] = useState(0);
  const card = useRef<HTMLDivElement>(null);

  const check = useCallback(() => {
    setShown(true); setN((x) => x + 1);
    const el = card.current; if (el) { el.classList.remove(s.settle); void el.offsetWidth; el.classList.add(s.settle); }
  }, []);

  const verdict = guess < REAL[0]
    ? "A little under, actually. Almost nobody guesses that low."
    : guess <= REAL[1]
      ? `Spot on. Most people guess far higher, around ${AVG_GUESS}%.`
      : `Your guess was about ${Math.round(guess / 5)} times too high. You're in good company: the average guess was ${AVG_GUESS}%.`;

  return (
    <figure className={s.root}>
      <div className={s.frame}>
        <div ref={card} className={s.card}>
          <p className={s.q}>What share of Reddit users do you think have posted severely toxic comments?</p>
          <div className={s.guess}>
            <label htmlFor="guess">Your guess</label>
            <output htmlFor="guess">{guess}%</output>
          </div>
          <input id="guess" className={s.range} type="range" min={0} max={100} value={guess}
            onChange={(e) => { setGuess(Number(e.target.value)); setShown(false); }} />
          {!shown && <button className={s.go} onClick={check}>Check my guess</button>}

          {shown && (
            <div key={n}>
              <div className={s.scale} aria-hidden="true">
                <div className={s.axis} />
                <div className={s.band} style={{ left: `${REAL[0]}%`, width: `${REAL[1] - REAL[0]}%` }} />
                <div className={s.mark} style={{ left: `${guess}%`, color: "#1d1d1f" }}><span>You: {guess}%</span><i /></div>
                <div className={`${s.mark} ${s.low} ${s.edge}`} style={{ left: `${REAL[0]}%`, color: "#248a3d", animationDelay: ".25s" }}><i /><span>Real: 3 to 7%</span></div>
                <div className={`${s.mark} ${s.low} ${s.lower}`} style={{ left: `${AVG_GUESS}%`, color: "#6e6e73", animationDelay: ".15s" }}><i /><span>Average guess: {AVG_GUESS}%</span></div>
              </div>
              <p className={s.verdict}>{verdict}</p>
              <button className={s.go} style={{ background: "#fff", color: "#1d1d1f", border: "1px solid #e5e5ea" }} onClick={() => setShown(false)}>Guess again</button>
            </div>
          )}
        </div>
      </div>
      <figcaption className={s.cap}>Fig. 3: Make a guess, then check it against the study. The real number covers a small, very active group.</figcaption>
    </figure>
  );
}
