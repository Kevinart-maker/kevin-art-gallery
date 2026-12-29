/**
 * Drift: the stickman's song. An original piece, computed in code (no samples).
 * Plucked strings are Karplus-Strong, run through a small clean amp.
 * Pure maths with no browser APIs, so it can be mixed in a worker.
 */
const PI = Math.PI;
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12);
/** Repeatable randomness, so every take sounds the same. */
const rng = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
type Rand = () => number;
type Buf = Float32Array<ArrayBuffer>;
const buf = (n: number): Buf => new Float32Array(n);

function biquad(x: Buf, type: "lp" | "hp" | "bp" | "pk", f: number, q: number, gain: number, sr: number) {
  const w = (2 * PI * Math.min(f, sr * 0.45)) / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q), A = 10 ** (gain / 40);
  let b0: number, b1: number, b2: number, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  if (type === "lp") { b1 = 1 - c; b0 = b2 = b1 / 2; }
  else if (type === "hp") { b1 = -(1 + c); b0 = b2 = -b1 / 2; }
  else if (type === "bp") { b0 = al; b1 = 0; b2 = -al; }
  else { b0 = 1 + al * A; b1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
  b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = v; y2 = y1; y1 = y; x[i] = y;
  }
}

/** v loudness · bright how hard the pick is · ring seconds to fade · stop when the finger lifts · d strum direction · w seconds between strings */
type Touch = { v?: number; bright: number; ring: number; stop?: number; d?: -1; w?: number };

function pluck(out: Buf, sr: number, at: number, midi: number, { v = 1, bright, ring, stop = 9 }: Touch, rand: Rand) {
  const pos = 0.17, f = hz(midi), period = sr / f, n0 = Math.floor(at * sr);
  const t60 = ring * Math.min(1.25, (170 / f) ** 0.35); // low strings ring longer than high ones
  const damp = 0.16 + 0.12 * (1 - bright), g = 10 ** (-3 / (f * t60));
  const N = Math.floor(period - damp - 0.001), frac = period - damp - N, ap = (1 - frac) / (1 + frac);
  // the pick: a short burst of noise, softened, with a notch where the string was picked
  const ex = buf(N + 1), soft = 0.75 - 0.6 * bright;
  let lp = 0;
  for (let i = 0; i <= N; i++) {
    const tri = i < N * pos ? i / (N * pos) : (N - i) / (N * (1 - pos));
    lp = lp * soft + (rand() * 2 - 1) * (1 - soft);
    ex[i] = lp * 0.75 + (tri - 0.5) * 0.55;
  }
  const comb = Math.max(1, Math.round(N * pos)), line = buf(N + 1);
  let mean = 0, pk = 0;
  for (let i = 0; i <= N; i++) { line[i] = ex[i] - 0.8 * ex[(i - comb + N + 1) % (N + 1)]; mean += line[i]; }
  mean /= N + 1;
  for (let i = 0; i <= N; i++) { line[i] -= mean; pk = Math.max(pk, Math.abs(line[i])); }
  const len = Math.min(out.length - n0, Math.floor(Math.min(t60 * 1.1, stop + 0.09) * sr)), off = stop * sr;
  let p = 0, prev = 0, ax = 0, ay = 0;
  for (let i = 0; i < len; i++) {
    const x = line[p], lpd = x * (1 - damp) + prev * damp; prev = x;
    const y = ap * lpd + ax - ap * ay; ax = lpd; ay = y; line[p] = y * g; if (++p >= N) p = 0;
    out[n0 + i] += (x / pk) * v * (i > off ? Math.exp(-(i - off) / (sr * 0.018)) : 1) * (i < 24 ? i / 24 : 1);
  }
}

function strum(x: Buf, sr: number, at: number, notes: number[], o: Touch, rand: Rand) {
  const order = o.d === -1 ? [...notes].reverse() : notes, w = o.w ?? 0.006;
  order.forEach((m, i) => pluck(x, sr, at + i * w, m, { ...o, v: ((o.v ?? 1) * (0.92 + 0.08 * rand())) / Math.sqrt(notes.length) }, rand));
}

type Tone = { drive: number; hp: number; pre?: [number, number, number] | null; lo: number; body: number; mid: [number, number]; hi: number; pickup?: number; trem?: [number, number] };

/** Turns bare strings into something you'd hear from an amp: pickup, a little drive, speaker. */
function amp(x: Buf, sr: number, tone: Tone) {
  // an electric's pickup hears each string twice, a hair apart, which hollows out the middle of the tone
  if (tone.pickup) { const k = Math.round(tone.pickup * sr); for (let i = x.length - 1; i >= k; i--) x[i] -= 0.55 * x[i - k]; }
  biquad(x, "hp", tone.hp, 0.7, 0, sr);
  if (tone.pre) biquad(x, "pk", tone.pre[0], tone.pre[2], tone.pre[1], sr);
  // twice the rate while it distorts, so no fizz folds back
  const d = tone.drive, bias = 0.12, k = Math.tanh(bias * d), shape = (s: number) => Math.tanh((s + bias) * d) - k, up = buf(x.length * 2);
  let last = 0;
  for (let i = 0; i < x.length; i++) { up[i * 2] = shape((last + x[i]) / 2); up[i * 2 + 1] = shape(x[i]); last = x[i]; }
  biquad(up, "lp", sr * 0.4, 0.7, 0, sr * 2);
  for (let i = 0; i < x.length; i++) x[i] = up[i * 2 + 1];
  biquad(x, "hp", tone.lo, 0.8, 0, sr); biquad(x, "pk", 120, 1.2, tone.body, sr); biquad(x, "pk", tone.mid[0], 1.1, tone.mid[1], sr);
  biquad(x, "lp", tone.hi, 0.8, 0, sr); biquad(x, "lp", tone.hi * 1.25, 0.7, 0, sr);
  if (tone.trem) for (let i = 0; i < x.length; i++) x[i] *= 1 - tone.trem[1] * (0.5 + 0.5 * Math.sin((2 * PI * tone.trem[0] * i) / sr));
}

/** A small warm room. */
function space(L: Buf, R: Buf, sr: number, mix: number, size = 1) {
  const run = (x: Buf, spread: number) => {
    const out = buf(x.length);
    for (const [ms, fb] of [[29.7, 0.72], [37.1, 0.7], [41.1, 0.68], [43.7, 0.66]]) {
      const n = Math.floor(((ms * size + spread) / 1000) * sr), b = buf(n); let p = 0, l = 0;
      for (let i = 0; i < x.length; i++) { const y = b[p]; l = y * 0.6 + l * 0.4; b[p] = x[i] + l * fb; out[i] += y * 0.25; if (++p >= n) p = 0; }
    }
    for (const ms of [5, 1.7]) {
      const n = Math.floor((ms / 1000) * sr), b = buf(n); let p = 0;
      for (let i = 0; i < x.length; i++) { const y = b[p], v = out[i]; out[i] = y - 0.6 * v; b[p] = v + 0.6 * out[i]; if (++p >= n) p = 0; }
    }
    biquad(out, "hp", 220, 0.7, 0, sr);
    return out;
  };
  const a = run(L, 0), b = run(R, 1.3);
  for (let i = 0; i < L.length; i++) { L[i] += a[i] * mix; R[i] += b[i] * mix; }
}

/* quiet drums */
function kick(o: Buf, s: number, sr: number, v: number) {
  let ph = 0;
  for (let i = 0; i < 0.28 * sr && s + i < o.length; i++) { const t = i / sr; ph += (2 * PI * (47 + 95 * Math.exp(-t * 42))) / sr; o[s + i] += v * 0.95 * Math.sin(ph) * Math.exp(-t * 13) * Math.min(1, i / 40); }
}
function snap(o: Buf, s: number, sr: number, v: number, r: Rand) {
  const n = Math.floor(0.12 * sr), b = buf(n);
  for (let i = 0; i < n; i++) { const t = i / sr; b[i] = (r() * 2 - 1) * (Math.exp(-t * 60) + 0.6 * Math.exp(-Math.abs(t - 0.011) * 500)); }
  biquad(b, "bp", 2300, 1.6, 0, sr);
  for (let i = 0; i < n && s + i < o.length; i++) o[s + i] += v * b[i] * 2;
}
function shaker(o: Buf, s: number, sr: number, v: number, r: Rand) {
  const n = Math.floor(0.08 * sr), b = buf(n);
  for (let i = 0; i < n; i++) { const t = i / sr; b[i] = (r() * 2 - 1) * Math.min(1, t * 55) * Math.exp(-t * 45); }
  biquad(b, "bp", 5600, 0.9, 0, sr);
  for (let i = 0; i < n && s + i < o.length; i++) o[s + i] += v * b[i] * 0.9;
}

/* ---------- the song. Steps are sixteenth notes: [step, notes, touch] ---------- */
type Hit = [number, number[], Touch];
const BPM = 94, SWING = 0.1, STEPS = 64, INTRO = 32, STEP = 60 / BPM / 4;
/** seconds in half a bar, used to come back in on time after a landing */
export const HALF_BAR = 120 / BPM;

const GUITAR: Tone = { drive: 1.5, hp: 130, hi: 3900, mid: [1500, 3], lo: 130, body: 0, pickup: 0.00072, trem: [4.7, 0.16] };
const CHORDS: [number, number[]][] = [[0, [50, 57, 61, 66, 69]], [16, [47, 57, 62, 66, 69]], [32, [43, 55, 59, 66, 69]], [48, [45, 55, 59, 62, 66]]];
const HITS: Hit[] = CHORDS.flatMap(([o, c]): Hit[] => [
  [o, c, { ring: 6, bright: 0.34, w: 0.018, stop: 0.95 }],
  [o + 6, c.slice(2), { ring: 5, bright: 0.38, v: 0.6, d: -1, w: 0.01, stop: 0.3 }],
  [o + 8, [c[3]], { ring: 5, bright: 0.45, v: 0.55 }],
  [o + 10, [c[4]], { ring: 5, bright: 0.45, v: 0.6 }],
  [o + 13, c.slice(2), { ring: 5, bright: 0.38, v: 0.55, d: -1, w: 0.01, stop: 0.3 }],
]);
const LEAD: Hit[] = [[20, 78, 3], [23, 76, 2], [26, 73, 5], [52, 74, 3], [55, 76, 2], [58, 69, 5]].map(([s, m, l]) => [s, [m], { ring: 5, bright: 0.4, stop: l * 0.16, v: 0.7 }]);
const BASS: Hit[] = [[0, 38, 5], [7, 38, 2], [10, 33, 3], [16, 35, 5], [23, 35, 2], [26, 30, 3], [32, 31, 5], [39, 31, 2], [42, 38, 3], [48, 33, 5], [55, 33, 2], [58, 28, 3]].map(([s, m, l]) => [s, [m], { ring: 5, bright: 0.16, stop: l * 0.155 }]);
const KICK = "x.......x.x.....x.......x.......x.......x.x.....x.......x.....x.";
const SNAP = "....x.......x.......x.......x.......x.......x.......x.......x...";
const SHAKE = "x.".repeat(32);
const LANDING: [number[], Touch] = [[38, 50, 57, 61, 66, 69], { ring: 7, bright: 0.45, w: 0.018 }];

const when = (s: number) => (s + (s % 2 ? SWING : 0)) * STEP;
const peak = (chans: Buf[]) => { let p = 0; chans.forEach((c) => { for (const v of c) p = Math.max(p, Math.abs(v)); }); return p || 1; };
const scale = (chans: Buf[], k: number) => { chans.forEach((c) => { for (let i = 0; i < c.length; i++) c[i] *= k; }); return k; };

function take(list: Hit[], n: number, sr: number, tone: Tone, seed: number, loose: number) {
  const x = buf(n), r = rng(seed);
  for (const [s, notes, o] of list) strum(x, sr, when(s) + loose * r(), notes, { ...o, v: (o.v ?? 1) * (s % 8 ? 0.92 : 1) }, r);
  scale([x], 0.75 / peak([x])); amp(x, sr, tone); scale([x], 0.6 / peak([x]));
  return x;
}

/** `part` limits the mix to the opening: bass and drums only, at the same levels as the full song. */
function mix(sr: number, steps: number, part: { hits: Hit[]; lead: Hit[]; bass: Hit[] }, gains?: [number, number]) {
  const len = steps * STEP, n = Math.ceil((len + 0.9) * sr), rand = rng(7), d = buf(n);
  // the same part played twice, one in each ear
  const one = take(part.hits, n, sr, GUITAR, 7, 0.009);
  const two = take(part.hits, n, sr, { ...GUITAR, mid: [1350, 3], drive: GUITAR.drive * 0.85, hi: GUITAR.hi * 0.92 }, 1931, 0.013);
  const low = take(part.bass, n, sr, { drive: 1.1, hp: 30, lo: 30, body: 1, pre: [62, 7, 0.7], mid: [800, 1], hi: 1500 }, 77, 0.002);
  const solo = take(part.lead, n, sr, { drive: 1, hp: 180, lo: 160, body: 0, mid: [1800, 2], hi: 3800 }, 411, 0.006);
  const echo = Math.floor(when(3) * sr);
  for (let i = echo; i < n; i++) solo[i] += solo[i - echo] * 0.26;
  const L = buf(n), R = buf(n);
  for (let i = 0; i < n; i++) { const c = low[i] * 0.62 + solo[i] * 0.46; L[i] = one[i] + two[i] * 0.14 + c; R[i] = two[i] + one[i] * 0.14 + c; }
  for (const [row, v, hit] of [[KICK, 0.3, kick], [SNAP, 0.2, snap], [SHAKE, 0.1, shaker]] as const)
    for (let s = 0; s < steps; s++) if (row[s] === "x") hit(d, Math.floor(when(s) * sr), sr, v * (s % 4 === 0 ? 1 : 0.78), rand);
  space(L, R, sr, 0.34);
  for (let i = 0; i < n; i++) { L[i] = L[i] * 0.8 + d[i]; R[i] = R[i] * 0.8 + d[i]; }
  const g1 = scale([L, R], gains?.[0] ?? 0.85 / peak([L, R]));
  for (const c of [L, R]) for (let i = 0; i < n; i++) c[i] = Math.tanh(c[i] * 0.9);
  return { L, R, len, n, g1 };
}

function landing(sr: number) {
  const n = Math.ceil(2.3 * sr), d = buf(n);
  const play = (at: number, seed: number, tone: Tone) => {
    const x = buf(n); strum(x, sr, at, ...LANDING, rng(seed));
    scale([x], 0.75 / peak([x])); amp(x, sr, tone); scale([x], 0.6 / peak([x])); return x;
  };
  const a = play(0.001, 11, GUITAR), b = play(0.007, 1931, { ...GUITAR, mid: [1350, 3] }), L = buf(n), R = buf(n);
  // a slow chorus on one side makes the chord shimmer
  const wobble = (i: number) => { const p = i - (0.011 + 0.002 * Math.sin((2 * PI * 0.7 * i) / sr)) * sr, k = Math.floor(p), f = p - k; return k > 0 ? a[k] * (1 - f) + a[k + 1] * f : 0; };
  for (let i = 0; i < n; i++) { const c = a[i] + 0.5 * wobble(i); L[i] = c + b[i] * 0.14; R[i] = b[i] + c * 0.14; }
  space(L, R, sr, 0.34 * 1.3, 1.15); kick(d, 0, sr, 0.26);
  for (let i = 0; i < n; i++) { const f = Math.min(1, (n - i) / (0.5 * sr)); L[i] = (L[i] + d[i]) * f; R[i] = (R[i] + d[i]) * f; }
  scale([L, R], 0.8 / peak([L, R]));
  return [L, R];
}

export type Song = {
  sr: number;
  /** seconds: one round of the loop, the opening, one beat */
  len: number; lead: number; beat: number;
  loop: Buf[]; opening: Buf[]; chord: Buf[];
  /** when his hand moves, in seconds from the start of a round */
  strums: { t: number; big: boolean }[];
};

export function renderSong(sr = 44100): Song {
  const { L, R, len, n, g1 } = mix(sr, STEPS, { hits: HITS, lead: LEAD, bass: BASS });
  // the ring-out folds back onto the start, so the loop has no seam
  const N = Math.round(len * sr);
  const loop = [L, R].map((c) => { const o = c.slice(0, N); for (let i = N; i < n; i++) o[i - N] += c[i]; return o; });
  const g2 = scale(loop, 0.85 / peak(loop));
  const open = mix(sr, INTRO, { hits: [], lead: [], bass: BASS.filter((h) => h[0] < INTRO) }, [g1, g2]);
  scale([open.L, open.R], g2);
  const steps = [...new Set([...HITS, ...LEAD].map((h) => h[0]))];
  return {
    sr, len, lead: open.len, beat: STEP * 4, loop, opening: [open.L, open.R], chord: landing(sr),
    strums: steps.map((s) => ({ t: when(s), big: HITS.some((h) => h[0] === s && h[1].length > 2) })).sort((a, b) => a.t - b.t),
  };
}
