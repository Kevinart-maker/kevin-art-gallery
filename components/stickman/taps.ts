// Small, dry interface sounds. Each one is two solid parts meeting: no low note that keeps ringing, because that's what makes a tap sound like a drum.
const PI = Math.PI, SR = 44100;
type Buf = Float32Array<ArrayBuffer>;
const noise = (s: number) => () => ((s = (s * 16807) % 2147483647) / 2147483647) * 2 - 1;

function ring(o: Buf, at: number, f: number, dec: number, v: number, att = 0.0008) {
  const n0 = Math.floor(at * SR);
  let ph = 0;
  for (let i = 0; n0 + i < o.length && i < dec * 7 * SR; i++) { const t = i / SR; ph += (2 * PI * f) / SR; o[n0 + i] += v * Math.sin(ph) * Math.exp(-t / dec) * Math.min(1, t / att); }
}
/** noise through a narrow window */
function click(o: Buf, at: number, f: number, dec: number, v: number, { q = 1, att = 0.0003, to = f, slide = 0.05, seed = 3 } = {}) {
  const n0 = Math.floor(at * SR), r = noise(seed);
  let lo = 0, bp = 0;
  for (let i = 0; n0 + i < o.length && i < (dec * 7 + att) * SR; i++) {
    const t = i / SR, g = 2 * Math.sin((PI * Math.min(9000, to + (f - to) * Math.exp(-t / slide))) / (SR * 2));
    for (let k = 0; k < 2; k++) { lo += g * bp; bp += g * (r() - lo - bp / q); }
    o[n0 + i] += v * bp * (t < att ? t / att : Math.exp(-(t - att) / dec));
  }
}
/** weight without ringing: one quick push of air */
function push(o: Buf, at: number, ms: number, v: number) {
  const n0 = Math.floor(at * SR), n = Math.floor((ms / 1000) * SR);
  for (let i = 0; i < n && n0 + i < o.length; i++) { const u = i / n; o[n0 + i] += v * Math.sin(2 * PI * u) * Math.sin(PI * u) ** 2; }
}
const MODES = [[1, 1, 0.0042], [1.47, 0.7, 0.0034], [2.09, 0.55, 0.0028], [2.83, 0.36, 0.002], [3.61, 0.2, 0.0015]];
function solid(o: Buf, at: number, { hz = 1900, weight = 0.5, edge = 0.4, v = 1, gap = 0.0021, seed = 3 } = {}) {
  push(o, at, 5.2, weight * v);
  click(o, at, 4600, 0.0007, edge * v, { q: 0.7, seed });
  click(o, at + gap, 3300, 0.0009, edge * 0.55 * v, { q: 0.7, seed: seed + 8 });
  for (const [k, a, d] of MODES) ring(o, at + 0.0002, hz * k, d, a * 0.2 * v, 0.0004);
}
function glint(o: Buf, at: number, f: number, v: number, dec: number) {
  for (const [k, a, d] of [[1, 1, 1], [1.003, 0.6, 0.9], [2.002, 0.22, 0.5], [3.98, 0.06, 0.2]]) ring(o, at, f * k, dec * d, a * v, 0.004);
}

export type TapName = "select" | "open" | "success" | "error" | "leap" | "feet";
/** [seconds long, loudness 0 to 1, how to draw it] */
export const TAPS: Record<TapName, [number, number, (o: Buf) => void]> = {
  select: [0.1, 0.42, (o) => solid(o, 0, { hz: 2650, weight: 0.3, edge: 0.3, gap: 0.0013 })],
  open: [0.26, 0.46, (o) => { click(o, 0, 1800, 0.0245, 0.09, { q: 0.9, att: 0.042, to: 5200, slide: 0.049, seed: 21 }); solid(o, 0.058, { hz: 2250 }); glint(o, 0.058, 1567.98, 0.06, 0.035); }],
  success: [1.1, 0.46, (o) => { solid(o, 0, { v: 0.6 }); solid(o, 0.088, { hz: 2250, v: 0.9, seed: 9 }); glint(o, 0.09, 1318.51, 0.2, 0.17); glint(o, 0.105, 1975.53, 0.12, 0.13); }],
  error: [0.32, 0.5, (o) => { for (const [t, v] of [[0, 1], [0.082, 0.85]]) { push(o, t, 7.5, 0.7 * v); solid(o, t, { hz: 1050, weight: 0.2, edge: 0.16, v }); } }],
  // the stickman: a rush of air when he takes off, and a landing you barely notice
  leap: [0.5, 0.3, (o) => click(o, 0, 420, 0.075, 0.6, { q: 1.5, att: 0.11, to: 2900, slide: 0.13 })],
  feet: [0.1, 0.1, (o) => { push(o, 0, 8, 0.6); click(o, 0, 1500, 0.002, 0.12); }],
};

// short echoes, different in each ear, so it sounds like it happened somewhere
const NEAR = [[[0.0071, 0.16], [0.0133, 0.11], [0.0217, 0.07], [0.0341, 0.04]], [[0.0089, 0.15], [0.0157, 0.1], [0.0249, 0.07], [0.0383, 0.04]]];
export function drawTap(name: TapName) {
  const [len, level, fn] = TAPS[name];
  const n = Math.ceil((len + 0.05) * SR), dry: Buf = new Float32Array(n), airy: Buf = new Float32Array(n);
  fn(dry);
  let l1 = 0, l2 = 0, q = 0, w = 0;
  for (let i = 0; i < n; i++) { l1 += 0.72 * (dry[i] - l1); l2 += 0.72 * (l1 - l2); dry[i] = l2; } // soften the very top
  for (let i = 0; i < n; i++) { q += 0.3 * (dry[i] - q); w += 0.16 * (q - w); airy[i] = q - w; } // only the airy part echoes, low echoes sound boxy
  const chans = NEAR.map((taps) => { const o = dry.slice(); for (const [t, g] of taps) { const d = Math.floor(t * SR); for (let i = d; i < n; i++) o[i] += airy[i - d] * g; } return o; });
  let p = 0;
  chans.forEach((o) => { for (const v of o) p = Math.max(p, Math.abs(v)); });
  chans.forEach((o) => { for (let i = 0; i < n; i++) o[i] *= (level / p) * Math.min(1, (n - i) / (0.01 * SR)); });
  return { sr: SR, chans, len };
}
