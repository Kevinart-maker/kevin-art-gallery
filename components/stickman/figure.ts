import { sound, type Jam } from "./sound";
import { HALF_BAR } from "./song";

/** The stickman: a small spring rig drawn as SVG paths, plus everything he does (leap, land, play, sit). */
const { sin, cos, PI } = Math;
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (x: number) => x * x * (3 - 2 * x);
const f1 = (n: number) => n.toFixed(2);
export const stillPlease = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// hx,hy hip · a torso lean · n head nod · gx,gy,gr guitar · fr fret hand · st strum · w 0 on the strings, 1 arm in the air · th angle of that arm
// lx,ly / rx,ry feet · kb which way the back knee bends · sq squash · m mouth open
const PLAY = { hx: 0, hy: -14.5, a: -0.05, n: 0.06, gx: 1.5, gy: -4, gr: -0.42, fr: 14, st: 0, w: 0, th: -1.6, lx: -5, ly: 0, rx: 4.5, ry: 0, kb: 1, sq: 1, m: 0 };
type Pose = typeof PLAY;
const POSES = {
  play: PLAY,
  sit: { ...PLAY, hx: -4, hy: -3.4, a: -0.1, n: 0.14, gx: 3, gy: -4.5, gr: -0.3, st: 2, lx: 5, rx: 8.5, kb: -1 },
  crouch: { ...PLAY, hx: -1, hy: -8, a: 0.42, n: -0.25, gx: 2.5, gy: -2, gr: -0.2, fr: 13, st: 2, th: -2.4, lx: -6, rx: 5.5, sq: 0.94 },
  launch: { ...PLAY, hy: -17, a: -0.12, n: -0.2, gx: 2, gy: -3, gr: -0.75, w: 1, th: -1.9, lx: -7, ly: -1, rx: 0, ry: -5, sq: 1.09, m: 1 },
  air: { ...PLAY, hy: -17, a: -0.22, n: -0.12, gx: 2, gy: -3, gr: -0.8, w: 1, th: 0, lx: -12.5, ly: -9, rx: 11.5, ry: -11, sq: 1.02, m: 1 },
  fall: { ...PLAY, hy: -16, a: 0.08, n: 0.05, gx: 2, gy: -3, gr: -0.6, w: 1, th: 0, lx: -7, ly: -2, rx: 7, ry: -3, sq: 1.05, m: 1 },
  // the way up has its own shapes: wind the arm back, punch the sky, tuck, open out
  charge: { ...PLAY, hx: -2, hy: -5.8, a: 0.62, n: -0.4, gx: 2.5, gy: -2, gr: -0.1, fr: 13, w: 1, th: 2.5, lx: -7, rx: 6, sq: 0.88 },
  rise: { ...PLAY, hy: -18, a: 0.1, n: -0.3, gx: 2, gy: -3, gr: -0.95, w: 1, th: -1.45, ly: 1, rx: 4, ry: -9, sq: 1.14, m: 1 },
  tuck: { ...PLAY, hy: -15, a: 0.5, n: 0.35, gx: 2.5, gy: -3, gr: -0.3, fr: 13, w: 1, th: -1.45, lx: -2, ly: -8, rx: 6, ry: -9, sq: 0.95 },
  land: { ...PLAY, hx: -1, hy: -7, a: 0.3, n: 0.3, gx: 2.5, gy: -2.5, gr: -0.25, fr: 13, st: 5, th: 0, lx: -9, rx: 8, sq: 0.9 },
} satisfies Record<string, Pose>;
const KEYS = Object.keys(PLAY) as (keyof Pose)[];

function limb(px: number, py: number, qx: number, qy: number, l: number, bend: number, foot = 0) {
  const D = Math.hypot(qx - px, qy - py), k = D > l * 2 ? (l * 2) / D : 1;
  qx = px + (qx - px) * k; qy = py + (qy - py) * k;
  const dx = qx - px, dy = qy - py, d = clamp(Math.hypot(dx, dy), 0.01, l * 2 - 0.01), h = Math.sqrt(l * l - (d * d) / 4);
  const jx = (px + qx) / 2 - (dy / d) * h * bend, jy = (py + qy) / 2 + (dx / d) * h * bend;
  const cx = lerp((px + qx) / 2, jx, 1.55), cy = lerp((py + qy) / 2, jy, 1.55);
  return `M${f1(px)} ${f1(py)}Q${f1(cx)} ${f1(cy)} ${f1(qx)} ${f1(qy)}${foot ? `l${f1(foot)} 0` : ""}`;
}

class Rig {
  v: Pose = { ...PLAY };
  goal: Pose = { ...PLAY };
  rot = 0; spin = 0; face = 1;
  hip = [0, 0];
  private d = Object.fromEntries(KEYS.map((k) => [k, 0])) as Pose;
  private k = 260; private c = 20;
  private el: Record<string, SVGElement> = {};
  constructor(svg: SVGSVGElement) {
    svg.querySelectorAll<SVGElement>("[data-p]").forEach((e) => { this.el[e.dataset.p!] = e; });
    this.draw();
  }
  to(name: keyof typeof POSES, over?: Partial<Pose>, k = 260, c = 20) { this.goal = { ...POSES[name], ...over }; this.k = k; this.c = c; }
  step(dt: number) {
    const n = Math.max(1, Math.ceil(dt / 0.006)), h = dt / n;
    for (let i = 0; i < n; i++) for (const k of KEYS) {
      if (k === "th") { this.v.th = this.goal.th; continue; }
      this.d[k] += (this.k * (this.goal[k] - this.v[k]) - this.c * this.d[k]) * h;
      this.v[k] += this.d[k] * h;
    }
    this.draw();
  }
  private draw() {
    const p = this.v, e = this.el, set = (n: string, d: string) => e[n]?.setAttribute("d", d);
    const sx = p.hx + 11.5 * sin(p.a), sy = p.hy - 11.5 * cos(p.a);
    const ha = p.a * 0.5 + p.n, cx = sx + 9 * sin(ha), cy = sy - 9 * cos(ha);
    const gx = lerp(p.hx, sx, 0.25) + p.gx, gy = p.hy + p.gy + 0.5;
    const onGuitar = (x: number, y: number) => [gx + x * cos(p.gr) - y * sin(p.gr), gy + x * sin(p.gr) + y * cos(p.gr)];
    const [fx, fy] = onGuitar(p.fr, 0.6), [qx, qy] = onGuitar(-0.5, p.st);
    const w = clamp(p.w, 0, 1), hx = lerp(qx, sx + 14 * cos(p.th), w), hy = lerp(qy, sy + 1 + 14 * sin(p.th), w);
    set("legB", limb(p.hx, p.hy, p.lx, p.ly - 1, 7.6, p.kb, -2.4 * p.kb));
    set("legF", limb(p.hx, p.hy, p.rx, p.ry - 1, 7.6, -1, 2.6));
    set("body", `M${f1(p.hx)} ${f1(p.hy)}L${f1(sx)} ${f1(sy)}L${f1(lerp(sx, cx, 0.4))} ${f1(lerp(sy, cy, 0.4))}`);
    set("armB", limb(sx, sy + 1, fx, fy, 8, 1));
    set("armF", limb(sx, sy + 1, hx, hy, 7.4, w > 0.5 ? -0.5 : 1));
    set("mouth", p.m > 0.45 ? "M1 3.3a1.5 1.6 0 1 0 1.6 0z" : "M0 3.6q1.8 1.5 3.4 0");
    e.guitar?.setAttribute("transform", `translate(${f1(gx)} ${f1(gy)}) rotate(${f1(p.gr * 57.296)})`);
    e.head?.setAttribute("transform", `translate(${f1(cx)} ${f1(cy)}) rotate(${f1(ha * 45)})`);
    e.all?.setAttribute("transform", `translate(0 -18) rotate(${f1(this.rot + this.spin)}) translate(0 18) scale(${f1(((this.face < 0 ? -1 : 1) * Math.max(0.35, Math.abs(this.face))) / Math.sqrt(clamp(p.sq, 0.6, 1.4)))} ${f1(p.sq)})`);
    this.hip = [p.hx, p.hy];
  }
}

type LeapOptions = { line?: HTMLElement | null; rise?: number; over?: number; hidden?: boolean };

export class Stickman {
  x = 0; y = 0;
  sat = false;
  jam: Jam | null = null;
  private rig: Rig;
  private mode: "idle" | "crouch" | "air" | "land" = "idle";
  private t = 0;
  private stood = 0;
  private clock = Math.random() * 4;
  private raf = 0;
  private dust = 9;
  private settle = 0;
  private dustEl: SVGElement | null;
  private shadow: SVGElement | null;
  private noteEls: SVGElement[];
  private notes: { el: SVGElement; t: number; x: number; s: number; d: number }[] = [];
  private trailPts: [number, number, number][] = [];
  private dips: { el: HTMLElement; x: number; v: number }[] = [];
  // the current jump
  private from = [0, 0]; private dest = [0, 0];
  private T = 0; private g = 0; private v0 = 0; private load = 0; private turns = 1; private dir = 1;
  private up = false;
  private line?: HTMLElement | null;
  private offLine?: HTMLElement | null;
  private kick: [number, number] | null = null;
  // the song
  private want = 0; private round: number | "end" = -1; private seen = -1; private down = false;
  private resume = false;

  constructor(
    private wrap: HTMLElement, svg: SVGSVGElement, private trail: SVGPathElement,
    private onPhase: (phase: "air" | "land" | "idle") => void,
  ) {
    this.rig = new Rig(svg);
    this.dustEl = svg.querySelector("[data-p=dust]");
    this.shadow = svg.querySelector("[data-p=shadow]");
    this.noteEls = [...svg.querySelectorAll<SVGElement>("[data-note]")];
  }
  get busy() { return this.mode !== "idle"; }
  place(x: number, y: number) { this.x = x; this.y = y; this.apply(); }
  private apply() { this.wrap.style.transform = `translate3d(${f1(this.x)}px,${f1(this.y)}px,0)`; }
  start() {
    let last = performance.now();
    const loop = (now: number) => { this.raf = requestAnimationFrame(loop); const dt = Math.min(0.05, Math.max(0, now - last) / 1000); last = now; this.frame(dt); };
    this.raf = requestAnimationFrame(loop);
  }
  stop() { cancelAnimationFrame(this.raf); this.hush(); this.dips.forEach((d) => { d.el.style.transform = ""; }); }
  /** stands him back up if he's sitting */
  wake() { this.t = 0; }

  leap(x: number, y: number, { line, rise, over, hidden }: LeapOptions = {}) {
    if (this.busy) return false;
    this.offLine = this.line; this.line = line; this.from = [this.x, this.y]; this.dest = [x, y];
    const dist = Math.hypot(x - this.x, y - this.y), climb = this.y - y;
    this.up = climb > 110;
    this.dir = Math.abs(x - this.x) > 12 ? Math.sign(x - this.x) : 1;
    this.T = this.up ? 0.66 + Math.min(0.36, climb / 1900) : 0.52 + Math.min(0.5, dist / 1300);
    // going up he shoots well past the spot, so he has real height to drop from
    const height = this.up ? climb + (over ?? 46 + climb * 0.05) : Math.max(rise ?? 30 + dist * 0.07, climb + 26);
    this.g = ((Math.sqrt(2 * height) + Math.sqrt(2 * (height + y - this.y))) / this.T) ** 2;
    this.v0 = Math.sqrt(2 * height * this.g);
    this.load = this.up ? (hidden ? 0.06 : 0.27) : 0.15;
    this.turns = this.T > 0.75 ? 2 : 1;
    this.mode = "crouch"; this.t = 0; this.sat = false;
    if (this.up) { this.rig.to("charge", undefined, 420, 30); }
    else this.rig.to("crouch", undefined, 520, 34);
    // he stops playing to jump, and picks the song back up after he lands
    this.resume = !!this.jam && !this.jam.over && this.jam.now() < this.jam.total;
    this.hush();
    return true;
  }
  async play(rounds = 2, delay = 0, open = true) {
    this.hush();
    const want = this.want, jam = await sound.jam(rounds, delay, open);
    if (!jam) return;
    if (want !== this.want || (this.busy && this.mode !== "land")) { jam.stop(); return; }
    this.jam = jam; this.round = -1; this.seen = -1;
  }
  hush() { this.want++; this.jam?.stop(); this.jam = null; }

  private strum(k = 1) { this.down = !this.down; this.rig.v.st = this.down ? -4 * k : 4; this.rig.goal.st = this.down ? 4 : -1.5; }
  private puff(n: number) {
    for (let i = 0; i < n; i++) {
      const el = this.noteEls.find((e) => !this.notes.some((q) => q.el === e));
      if (!el) return;
      this.notes.push({ el, t: -i * 0.09, x: 7 + Math.random() * 9, s: Math.random() < 0.5 ? -1 : 1, d: 0.9 + Math.random() * 0.4 });
    }
  }

  private frame(dt: number) {
    const r = this.rig;
    this.t += dt; this.clock += dt; this.dust += dt;
    this.stood = this.mode === "idle" ? this.stood + dt : 0;
    const turnTo = this.mode !== "idle" ? this.dir : this.stood > 0.12 ? 1 : r.face; // turns round once he has landed and stood up
    r.face = clamp(r.face + clamp(turnTo - r.face, -dt * 15, dt * 15), -1, 1);
    if (this.mode === "crouch") {
      if (this.up) r.v.hx = -2 + 0.5 * sin(this.t * 95) * (this.t / this.load); // shaking with effort
      if (this.t > this.load) this.takeOff();
    } else if (this.mode === "air") this.fly(dt);
    else if (this.mode === "land" && this.t > (this.up ? 0.28 : 0.2)) { this.mode = "idle"; this.t = 0; this.settle = 0.35; this.onPhase("idle"); }
    if (this.mode === "idle") this.idle(dt);
    // no music, no strumming: his arm goes up when he jumps but never swings at the strings
    else if (!this.resume) { r.goal.st = 2; r.goal.th = r.v.th = -2.25; }
    if (this.mode !== "air") r.rot = lerp(r.rot, 0, Math.min(1, dt * 18));
    r.step(dt);
    this.effects(dt);
    this.apply();
  }
  private takeOff() {
    this.mode = "air"; this.t = 0;
    this.rig.to(this.up ? "rise" : "launch", undefined, this.up ? 900 : 600, this.up ? 36 : 30);
    if (this.up) { this.dust = 0; this.kick = [this.x, this.y]; if (this.offLine) this.dips.push({ el: this.offLine, x: 0, v: 230 }); }
    if (this.resume) sound.play("leap", { volume: this.up ? 1 : 0.7, pitch: this.up ? 4 : 0 });
    this.onPhase("air");
  }
  private fly(dt: number) {
    const r = this.rig, u = clamp(this.t / this.T, 0, 1), [x0, y0] = this.from, [x1, y1] = this.dest, px = this.x;
    this.x = lerp(x0, x1, u); this.y = u >= 1 ? y1 : y0 - this.v0 * this.t + 0.5 * this.g * this.t * this.t;
    const vx = dt ? (this.x - px) / dt : 0;
    if (this.up) {
      // uppercut off the ground, one somersault, then a full arm swing down onto the strings
      const punch = ease(clamp(u / 0.1, 0, 1)), swing = ease(clamp((u - 0.6) / 0.4, 0, 1));
      const th = u < 0.6 ? lerp(2.5, -1.45, punch) : lerp(-1.45, PI * 1.38, swing);
      r.spin = this.dir * 360 * ease(clamp((u - 0.24) / 0.42, 0, 1));
      if (u > 0.9) r.to("fall", { w: 0, st: -7, th }, 1000, 42);
      else if (u > 0.64) r.to("air", { th }, 420, 26);
      else if (u > 0.26) r.to("tuck", { th }, 420, 28);
      else r.goal.th = th;
    } else {
      const th = -PI * 0.62 + PI * 2 * this.turns * ease(u);
      if (u > 0.86) r.to("fall", { w: 0, st: -7, th }, 900, 40);
      else if (u > 0.62) r.to("fall", { th }, 260, 24);
      else if (u > 0.12) r.to("air", { th }, 340, 24);
      else r.goal.th = th;
    }
    r.rot = lerp(r.rot, clamp(vx * 0.03, -16, 16) * (1 - u), Math.min(1, dt * 12));
    if (u >= 1) this.landed();
  }
  private landed() {
    this.rig.spin = 0; this.kick = null; this.mode = "land"; this.t = 0; this.dust = 0;
    this.rig.to("land", this.up ? { hy: -5.6, sq: 0.84 } : undefined, 900, 38);
    if (this.resume) {
      this.rig.v.st = -5;
      sound.chord({ volume: this.up ? 1 : 0.8 });
      this.puff(3);
      void this.play(1, HALF_BAR, false);
    } else sound.play("feet");
    if (this.line) this.dips.push({ el: this.line, x: 0, v: this.up ? 210 : 150 });
    this.onPhase("land");
  }

  private idle(dt: number) {
    const r = this.rig, J = this.jam, now = J ? J.now() : -Infinity;
    if (stillPlease()) { r.to("play", { st: 2 }); if (J?.over) this.jam = null; return; }
    // a few seconds after he stops, he sits down and goes still
    if (J) this.t = 0;
    this.sat = !J && this.t > 5;
    if (this.sat) { r.to("sit", undefined, 150, 21); return; }
    if (!J || now < -J.lead) { r.to("play", { st: 2, hy: -14.5 + 0.35 * sin(this.clock * 2) }, 160, 20); return; }
    const beat = (now + J.lead) / J.beat, b = beat % 1, bob = Math.abs(sin(beat * PI));
    if (now >= J.total) {
      if (this.round !== "end") { this.round = "end"; this.strum(1.3); this.puff(3); }
      if (J.over || now > J.total + 1.2) this.jam = null;
    } else if (now >= 0) {
      // his hand follows the real notes
      const round = Math.floor(now / J.len), at = now % J.len;
      if (round !== this.round) { this.round = round; this.seen = -1; }
      J.strums.forEach((q, i) => { if (i > this.seen && at >= q.t) { this.seen = i; this.strum(q.big ? 1.2 : 0.8); if (q.big || i % 2 === 0) this.puff(1); } });
    }
    this.settle = Math.max(0, this.settle - dt);
    r.to("play", {
      hy: -14.5 + bob * 1.1, a: -0.05 + 0.06 * sin(beat * PI), n: 0.04 + 0.16 * (1 - b) * (b < 0.5 ? 1 : 0.4),
      st: now < 0 ? 2 : r.goal.st, // bass and drums only: he nods along, hand on the strings
      fr: 14 + 1.6 * Math.round(sin(beat * 0.8) + sin(beat * 0.37)), ry: b < 0.4 ? -1.7 : 0, gr: -0.42 + 0.05 * sin(beat * PI),
    }, this.settle ? 300 : 240, this.settle ? 15 : 22);
  }

  private effects(dt: number) {
    if (this.mode === "air") this.trailPts.push([this.x + this.rig.hip[0], this.y - 16, this.clock]);
    if (this.trailPts.length) {
      this.trailPts = this.trailPts.filter((h) => this.clock - h[2] < 0.16);
      this.trail.setAttribute("d", this.trailPts.length > 1 ? "M" + this.trailPts.map((h) => `${f1(h[0])} ${f1(h[1])}`).join("L") : "");
    }
    const k = this.dust / 0.4;
    if (this.dustEl) {
      this.dustEl.style.opacity = String(k < 1 ? 1 - k : 0);
      this.dustEl.setAttribute("transform", `${this.kick ? `translate(${f1(this.kick[0] - this.x)} ${f1(this.kick[1] - this.y)}) ` : ""}scale(${f1(0.5 + 0.8 * Math.sqrt(Math.min(1, k)))})`);
    }
    if (this.shadow) this.shadow.style.opacity = this.mode === "air" ? "0" : "1";
    this.notes = this.notes.filter((n) => {
      n.t += dt;
      const u = clamp(n.t / n.d, 0, 1);
      n.el.style.opacity = String(u >= 1 || u <= 0 ? 0 : Math.min(1, u * 8) * (1 - u * u));
      n.el.setAttribute("transform", `translate(${f1(n.x + n.s * 3 * sin(u * 6) + u * 5)} ${f1(-26 - 24 * u)}) scale(${f1(0.6 + 0.4 * Math.min(1, u * 5))}) rotate(${f1(n.s * 12 * sin(u * 5))})`);
      return u < 1;
    });
    // the line he lands on dips and springs back
    this.dips = this.dips.filter((d) => {
      d.v += (-620 * d.x - 17 * d.v) * dt; d.x += d.v * dt;
      const done = Math.abs(d.x) < 0.05 && Math.abs(d.v) < 2;
      d.el.style.transform = done ? "" : `translateY(${f1(d.x)}px)`;
      return !done;
    });
  }
}

export type Spot = { key: string; x: number; y: number; el: HTMLElement };
type Row = { left: number; right: number; top: number; bottom: number; el: HTMLElement; key: string };
/**
 * Where should he stand? Reads the real lines of text marked data-line, finds the third from last one
 * on screen, and looks for clear space beside it. data-solid marks things he shouldn't cover.
 */
export function findSpot(root: HTMLElement): Spot | null {
  const w = 20, h = 45, R0 = root.getBoundingClientRect(), H = window.innerHeight;
  const lines: Row[] = [], solid: Row[] = [];
  root.querySelectorAll<HTMLElement>("[data-line],[data-solid]").forEach((el) => {
    if (!el.offsetParent) return;
    const range = document.createRange();
    range.selectNodeContents(el);
    const rows: Row[] = [];
    [...range.getClientRects()].filter((q) => q.width > 2).forEach((q) => {
      const row = rows.find((z) => Math.abs(z.bottom - q.bottom) < 8);
      if (row) { row.left = Math.min(row.left, q.left); row.right = Math.max(row.right, q.right); row.top = Math.min(row.top, q.top); }
      else rows.push({ left: q.left, right: q.right, top: q.top, bottom: q.bottom, el, key: "" });
    });
    rows.forEach((q, i) => { q.key = (el.dataset.line || el.textContent!.trim().slice(0, 24)) + i; solid.push(q); if (el.hasAttribute("data-line")) lines.push(q); });
  });
  const seen = lines.filter((q) => q.top > 56 && q.bottom < H - 6).sort((a, b) => a.bottom - b.bottom);
  if (!seen.length) return null;
  const blocked = (x: number, feet: number, self?: Row) => solid.some((q) => q !== self && q.right > x - w && q.left < x + w && q.bottom > feet - h && q.top < feet - 3);
  const third = Math.max(0, seen.length - 3);
  for (const j of [third, third + 1, third - 1, third + 2, third - 2]) {
    const q = seen[j];
    if (!q) continue;
    // on the same baseline, right after the words
    const feet = q.bottom - 4;
    for (let x = q.right + w + 2; x < Math.min(q.right + 130, R0.right - w - 6); x += 6) if (!blocked(x, feet)) return { key: q.key, el: q.el, x: x - R0.left, y: feet - R0.top };
    // no room there (phones): on top of the words
    const top = q.top + 2;
    for (let x = q.right - w; x > q.left + w; x -= 6) if (!blocked(x, top, q)) return { key: q.key, el: q.el, x: x - R0.left, y: top - R0.top };
  }
  return null;
}
