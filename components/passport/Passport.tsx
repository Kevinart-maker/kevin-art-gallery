"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import s from "./Passport.module.css";
import Loader from "./Loader";
import Pill, { type Tone } from "./Pill";

type State = "run" | "ok" | "warn" | "bad" | "mute" | "ask" | "human";
type Meta = { chip?: string; icon?: "key" | "rec"; meter?: [number, number]; text?: string };
type Step = { id: number; label: string; state: State; meta?: Meta; rule?: string; say?: string; final?: boolean };

const SC = {
  pen: { label: "£90 fine", t: "Charge renter £90", car: "Mercedes G-Class", s: "Parking fine and admin fee", amt: 90, used: 390, rec: "a3f9c1" },
  dmg: { label: "£1,200 damage", t: "Charge renter £1,200", car: "Range Rover Sport", s: "Kerb damage, front left wheel", amt: 1200, used: 180, rec: "7be20d" },
  cap: { label: "Daily cap", t: "Charge renter £90", car: "BMW M4", s: "Bus lane fine", amt: 90, used: 540, rec: "c40e88" },
};
type Key = keyof typeof SC;
const ORDER: Key[] = ["pen", "dmg", "cap"];
const PER = 150, DAY = 600;
const money = (n: number) => "£" + n.toLocaleString("en-GB");

const Svg = ({ children, sw = 2 }: { children: React.ReactNode; sw?: number }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const I = {
  key: <Svg><circle cx="8" cy="15" r="4" /><path d="M11 12l9-9M16 7l3 3" /></Svg>,
  rec: <Svg><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></Svg>,
  car: <Svg><path d="M5 17H3v-5l2-5h14l2 5v5h-2M7 17h10" /><circle cx="7" cy="17" r="2" /><circle cx="17" cy="17" r="2" /></Svg>,
  team: <Svg><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.3c2.2.7 3.5 2.8 3.5 5.7" /></Svg>,
  time: <Svg><path d="M6 2h12M6 22h12M7 2v4l5 6 5-6V2M7 22v-4l5-6 5 6v4" /></Svg>,
  x: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>,
  tick: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  cv: <svg className={s.cv} viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3.5l4.5 4.5L6 12.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
};

function MetaView({ m }: { m?: Meta }) {
  if (!m) return null;
  if (m.meter) {
    const [v, max] = m.meter;
    const tone = v > max ? s.bad : v / max > 0.75 ? s.warn : "";
    return <><span className={`${s.meter} ${tone}`}><i style={{ width: `${Math.min(100, (v / max) * 100)}%` }} /></span><span>{money(v)} of {money(max)}</span></>;
  }
  if (m.chip) return <span className={s.chip}>{m.icon && I[m.icon]}{m.chip}</span>;
  return <span>{m.text}</span>;
}

/**
 * The agent passport: a penalties agent's charge checked step by step.
 * `auto` plays the scenarios forever with no controls (the gallery). Otherwise it's the full figure.
 */
export default function Passport({ auto = false }: { auto?: boolean }) {
  const [steps, setSteps] = useState<Step[]>([]);
  const [status, setStatus] = useState<{ tone: Tone; text: string; busy: boolean }>({ tone: "", text: "Idle", busy: false });
  const [cur, setCur] = useState<Key>("pen");
  const [reqOn, setReqOn] = useState(false);
  const [filled, setFilled] = useState(false);
  const [asking, setAsking] = useState(false);
  const [open, setOpen] = useState<Set<number>>(new Set());
  const [speed, setSpeed] = useState(1);
  const speedRef = useRef(1);
  const run = useRef(0);
  const ids = useRef(0);
  const decide = useRef<((yes: boolean) => void) | null>(null);
  const card = useRef<HTMLDivElement>(null);

  const mood = (m: "" | "shake" | "good") => {
    const el = card.current; if (!el) return;
    el.classList.remove(s.shake, s.good); void el.offsetWidth;
    if (m) el.classList.add(s[m]);
  };
  const buzz = (p: number | number[]) => { if (!auto) try { navigator.vibrate?.(p); } catch {} };

  const play = useCallback(async (k: Key) => {
    const id = ++run.current;
    const alive = () => id === run.current;
    const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, (ms * (0.75 + Math.random() * 0.5)) / speedRef.current));
    const add = (st: Omit<Step, "id">) => { const n = ++ids.current; setSteps((x) => [...x, { ...st, id: n }]); return n; };
    const upd = (n: number, p: Partial<Step>) => setSteps((x) => x.map((z) => (z.id === n ? { ...z, ...p } : z)));
    const c = SC[k];

    setCur(k); setSteps([]); setFilled(false); setAsking(false); setOpen(new Set()); mood("");
    setStatus({ tone: "", text: "Idle", busy: false });
    setReqOn(false); await wait(220); if (!alive()) return;
    setReqOn(true); await wait(380); if (!alive()) return;
    setStatus({ tone: "", text: "Checking", busy: true });

    const finish = async () => {
      const f = add({ label: "Charging renter", state: "run" });
      await wait(560); if (!alive()) return;
      upd(f, { state: "ok", final: true, label: `Charged ${money(c.amt)}`, meta: { chip: c.rec, icon: "rec" } });
      setFilled(true); mood("good"); buzz(12);
      setStatus({ tone: "ok", text: "All clear", busy: false });
    };

    const total = c.used + c.amt;
    const checks = [
      { run: "Checking signature", ok: "Signature matches", name: "Signature", ms: 380, meta: { chip: "7f3a…c91e", icon: "key" } as Meta,
        rule: "This request was signed with the key that belongs to penalties-agent.", pass: true },
      { run: "Checking scope", ok: "Allowed to charge", name: "Scope", ms: 420,
        rule: "It can take payments, but only from the renter on that booking.", pass: true },
      { run: "Checking amount", ok: "Amount is within its limit", bad: "Too much for one charge", name: "Amount", ms: 520, meta: { meter: [c.amt, PER] } as Meta,
        rule: `It can charge up to ${money(PER)} at a time.`, pass: c.amt <= PER,
        say: `I tried to charge ${money(c.amt)}, but I can only charge up to ${money(PER)} at a time.` },
      { run: "Checking today's limit", ok: total / DAY > 0.75 ? "Nearly at today's limit" : "Within today's limit", bad: "Goes over today's limit", name: "Today's limit", ms: 760,
        meta: { meter: [total, DAY] } as Meta, warn: total / DAY > 0.75,
        rule: `It can charge up to ${money(DAY)} a day, and has charged ${money(c.used)} so far.`, pass: total <= DAY,
        say: `I've already charged ${money(c.used)} today, so this ${money(c.amt)} would take me past my ${money(DAY)} daily limit.` },
      { run: "Checking approval rules", ok: "No approval needed", name: "Approval rules", ms: 440, meta: { text: "parking fine" } as Meta,
        rule: "Damage claims and deposits always need a person to say yes.", pass: true },
    ];

    for (let i = 0; i < checks.length; i++) {
      const q = checks[i];
      const n = add({ label: q.run, state: "run", rule: q.rule });
      await wait(q.ms); if (!alive()) return;
      if (q.pass) { upd(n, { label: q.ok, state: q.warn ? "warn" : "ok", meta: q.meta }); buzz(6); await wait(140); continue; }

      upd(n, { label: q.bad!, state: "bad", meta: q.meta, say: q.say });
      mood("shake"); buzz([40, 50, 40]);
      setStatus({ tone: "bad", text: "Blocked", busy: false });
      for (let j = i + 1; j < checks.length; j++) add({ label: checks[j].name, state: "mute", meta: { text: "not reached" }, rule: checks[j].rule });
      await wait(650); if (!alive()) return;

      const w = add({ label: "Waiting on you", state: "ask", meta: { text: "ops team" }, rule: "The agent did nothing wrong. This charge is just above its job." });
      setOpen(new Set([w])); setAsking(true);
      setStatus({ tone: "warn", text: "Needs you", busy: false });
      const yes = await new Promise<boolean>((res) => {
        decide.current = res;
        if (auto) setTimeout(() => res(k !== "cap"), 1900 / speedRef.current);
      });
      decide.current = null;
      if (!alive()) return;
      setAsking(false); setOpen(new Set());
      upd(w, { state: "human", label: yes ? "Approved by you" : "Denied by you", meta: { text: "just now" } });
      setStatus({ tone: "", text: "Logging", busy: true });
      if (yes) { await finish(); return; }
      const f = add({ label: "Logging decision", state: "run" });
      await wait(520); if (!alive()) return;
      upd(f, { state: "ok", label: "Not charged", meta: { text: "logged" } });
      setStatus({ tone: "", text: "Closed", busy: false });
      return;
    }
    await finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto]);

  useEffect(() => {
    if (!auto) { play("pen"); return () => { run.current++; }; }
    let stop = false;
    (async () => {
      for (let i = 0; !stop; i++) {
        await play(ORDER[i % ORDER.length]);
        await new Promise((r) => setTimeout(r, 2600));
      }
    })();
    return () => { stop = true; run.current++; };
  }, [auto, play]);

  const c = SC[cur];
  const toggle = (n: number) => setOpen((o) => { const x = new Set(o); if (x.has(n)) x.delete(n); else x.add(n); return x; });

  const body = (
    <div className={s.stage}>
      <div className={`${s.req} ${reqOn ? "" : s.away}`}>
        <b>{c.t}</b>
        <small><span className={s.chip}>{I.car}{c.car}</span>{c.s}</small>
      </div>
      <div ref={card} className={s.card}>
        <div className={s.head}>
          <span className={s.av} aria-hidden="true" />
          <div className={s.who}>
            <b>penalties-agent</b>
            <span>{I.team}ops team</span>
            <span title="This passport expires in 6 days">{I.time}expires in 6 days</span>
          </div>
          <Pill {...status} speed={speed} />
        </div>
        <ul className={`${s.tl} ${filled ? s.done : ""}`}>
          <span className={s.fill} />
          {steps.map((st) => {
            const isOpen = open.has(st.id);
            const cls = [s.st, s[`s-${st.state}`], st.rule ? s.has : "", isOpen ? s.open : "", st.final ? s.final : ""].join(" ");
            return (
              <li key={st.id} className={cls}>
                <div className={s.inner}>
                  <span className={s.dot}>
                    {st.state === "run" ? <Loader size={22} speed={speed} /> : st.state === "bad" ? I.x : st.final ? I.tick : <i />}
                  </span>
                  <button className={s.row} aria-expanded={st.rule ? isOpen : undefined} onClick={() => st.rule && toggle(st.id)} tabIndex={st.rule && !auto ? 0 : -1}>
                    <span className={s.lb}>{st.label}{st.rule && I.cv}</span>
                    <span className={s.mt}><MetaView m={st.meta} /></span>
                  </button>
                  {st.rule && <div className={s.dt}><div>{st.rule}</div></div>}
                  {st.say && <div className={s.blk}>{st.say}</div>}
                  {st.state === "ask" && asking && (
                    <div className={s.acts}>
                      <button className={s.pri} onClick={() => decide.current?.(true)}>Approve {money(c.amt)}</button>
                      <button onClick={() => decide.current?.(false)}>Deny</button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );

  if (auto) return <div className={`${s.root} ${s.auto}`} aria-hidden="true" style={{ pointerEvents: "none" }}>{body}</div>;

  return (
    <figure className={s.root} style={{ margin: 0 }}>
      <div className={s.frame}>
        <div className={s.ctl}>
          <div className={s.seg} role="group" aria-label="Scenario">
            {ORDER.map((k) => <button key={k} aria-pressed={cur === k} onClick={() => play(k)}>{SC[k].label}</button>)}
          </div>
          <div className={s.seg} role="group" aria-label="Playback speed">
            {[0.25, 0.5, 1].map((v) => (
              <button key={v} aria-pressed={speed === v} onClick={() => { speedRef.current = v; setSpeed(v); }}>{v}×</button>
            ))}
            <button aria-pressed={false} onClick={() => play(cur)}>Replay</button>
          </div>
        </div>
        {body}
      </div>
      <figcaption className={s.cap}>Hover or tap a step to see the rule behind it. Sample data for a fictional car rental company.</figcaption>
    </figure>
  );
}
