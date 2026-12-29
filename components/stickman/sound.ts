import * as R from "@anaarsonist/ruido";
import type { Song } from "./song";
import { TAPS, drawTap, type TapName } from "./taps";

/**
 * Every sound on the site goes through here, played with ruido.
 * It starts off on every page load. Until someone taps the speaker, play() does nothing.
 */
type Chans = Float32Array<ArrayBuffer>[];
const toBuffer = (sr: number, chans: Chans) => {
  const b = new AudioBuffer({ length: chans[0].length, sampleRate: sr, numberOfChannels: chans.length });
  chans.forEach((c, i) => b.copyToChannel(c, i));
  return b;
};

/** ruido lets you add your own kind of layer. This one plays audio we worked out ourselves. */
type Build = (rc: Parameters<R.Layer["render"]>[0], out: GainNode) => { sources: AudioBufferSourceNode[]; end: number };
const played = (seconds: number, build: Build) =>
  R.defineLayer("played", { attack: 0, decay: seconds, peak: 1 }, {}, (rc) => {
    const out = rc.context.createGain();
    out.gain.value = rc.force;
    out.connect(rc.destination);
    const { sources, end } = build(rc, out);
    return {
      end: rc.time + end,
      release: () => rc.time + end,
      stop: (at: number) => { out.gain.setTargetAtTime(0, at, 0.006); sources.forEach((s) => { try { s.stop(at + 0.05); } catch {} }); },
    };
  });
const shot = (get: () => AudioBuffer, seconds: number, vary?: { pitch: number; level: number }) =>
  R.defineCue({
    gain: 1, room: 0, retrigger: "stack", vary,
    layers: [played(seconds, (rc, out) => {
      const s = rc.context.createBufferSource();
      s.buffer = get(); s.playbackRate.value = rc.pitch; s.connect(out); s.start(rc.time);
      return { sources: [s], end: seconds / rc.pitch };
    })],
  });

const drawn = new Map<TapName, AudioBuffer>();
const tapBuffer = (n: TapName) => {
  let b = drawn.get(n);
  if (!b) { const t = drawTap(n); b = toBuffer(t.sr, t.chans); drawn.set(n, b); }
  return b;
};
const taps = Object.fromEntries((Object.keys(TAPS) as TapName[]).map((n) => [n, shot(() => tapBuffer(n), TAPS[n][0], { pitch: 0.12, level: 0.05 })])) as Record<TapName, R.Cue>;
const theme = R.defineTheme({ name: "portfolio", extends: R.glass, space: null, gain: 1, room: 0, cues: taps });

/* the song: mixed once, off the main thread, then kept */
type Mixed = Omit<Song, "loop" | "opening" | "chord"> & { loop: AudioBuffer; opening: AudioBuffer; chord: AudioBuffer };
let mixed: Promise<Mixed> | null = null;
let ready: Mixed | null = null;
function mixInWorker() {
  return new Promise<Song>((resolve, reject) => {
    const w = new Worker(new URL("./song.worker.ts", import.meta.url), { type: "module" });
    w.onmessage = (e: MessageEvent<Song>) => { resolve(e.data); w.terminate(); };
    w.onerror = (e) => { reject(e); w.terminate(); };
    w.postMessage(0);
  });
}
function warm() {
  mixed ??= mixInWorker()
    .catch(async () => (await import("./song")).renderSong()) // no worker: mix it here instead
    .then((s) => (ready = { ...s, loop: toBuffer(s.sr, s.loop), opening: toBuffer(s.sr, s.opening), chord: toBuffer(s.sr, s.chord) }))
    .catch((e) => { mixed = null; throw e; });
  return mixed;
}
const chordCue = shot(() => ready!.chord, 2.3);

export type Jam = Pick<Mixed, "len" | "beat" | "strums"> & {
  total: number; lead: number;
  /** seconds since the guitar came in, read off the audio clock. Negative while the opening plays. */
  now(): number;
  readonly over: boolean;
  stop(): void;
};

let on = false, wokeAt = 0;
export const sound = {
  /** What the visitor last chose with the speaker. Kept while they move around the site, gone on a refresh. */
  wanted: false,
  get on() { return on; },
  set(v: boolean) {
    on = v;
    R.setEnabled(v);
    if (!v) return;
    R.setTheme(theme);
    R.setVolume(0.8);
    void R.unlock();
    wokeAt = performance.now();
  },
  play(name: TapName, o?: R.PlayOptions) { if (on) R.play(taps[name], o); },
  chord(o?: R.PlayOptions) { if (on && ready) R.play(chordCue, o); },
  warm() { warm().catch(() => {}); },
  /** Plays the song for a few rounds, then ends on its chord. `open` starts with just bass and drums. */
  async jam(rounds = 2, delay = 0, open = true): Promise<Jam | null> {
    const asked = performance.now(), m = await warm().catch(() => null);
    if (!on || !m) return null;
    const total = m.len * rounds, lead = open ? m.lead : 0;
    let clock: (() => number) | null = null, stopped = false;
    const cue = R.defineCue({
      gain: 0.85, room: 0,
      layers: [played(lead + total + 2.3, (rc, out) => {
        const source = (buffer: AudioBuffer, at: number) => { const s = rc.context.createBufferSource(); s.buffer = buffer; s.connect(out); s.start(rc.time + at); return s; };
        const loop = source(m.loop, lead);
        loop.loop = true; loop.stop(rc.time + lead + total);
        const sources = [loop, source(m.chord, lead + total)];
        if (lead) sources.push(source(m.opening, 0));
        const late = (rc.context as AudioContext).outputLatency || 0;
        clock = () => rc.context.currentTime - late - rc.time - lead;
        return { sources, end: lead + total + 2.3 };
      })],
    });
    // the audio engine fades itself in for a moment when it wakes up, so give the first note room
    const waited = (performance.now() - asked) / 1000;
    const h = R.play(cue, { delay: Math.max(delay - waited, 0.16 - (performance.now() - wokeAt) / 1000, 0) });
    return {
      len: m.len, beat: m.beat, strums: m.strums, total, lead,
      now: () => (clock ? clock() : -Infinity),
      get over() { return stopped || !h.playing; },
      stop() { stopped = true; h.stop(); },
    };
  },
};
