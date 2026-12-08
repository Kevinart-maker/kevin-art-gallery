"use client";

import { useState } from "react";
import { podcast } from "@/lib/content";

const heights = [40, 70, 55, 90, 60, 35, 80, 65, 45, 95, 50, 70, 30, 85, 60, 40, 75, 55, 90, 45, 65, 35, 80, 50];

/** Tap the disc: it spins, a dot orbits it, the waveform moves. */
export default function PodcastCard() {
  const [playing, setPlaying] = useState(false);
  const ps = playing ? "running" : "paused";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, padding: 18, borderRadius: 22, background: "#f5f5f7", overflow: "hidden" }}>
      <button onClick={() => setPlaying(!playing)} aria-label={playing ? "Pause" : "Play"} style={{ position: "relative", width: 96, height: 96, flex: "none", border: "none", padding: 0, background: "transparent", cursor: "pointer" }}>
        <span style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "1px dashed #c7c7cc", animation: "spin 6s linear infinite", animationPlayState: ps }}>
          <span style={{ position: "absolute", left: "50%", top: -3, width: 6, height: 6, marginLeft: -3, borderRadius: "50%", background: "#1d1d1f" }} />
        </span>
        <span style={{ position: "absolute", inset: 6, borderRadius: "50%", background: "radial-gradient(circle at 50% 50%,#2c2c2e 0,#1d1d1f 60%,#3a3a3c 100%)", animation: "spin 3.2s linear infinite", animationPlayState: ps }}>
          <span style={{ position: "absolute", inset: "22%", borderRadius: "50%", border: "1px solid rgba(255,255,255,.12)" }} />
          <span style={{ position: "absolute", inset: "36%", borderRadius: "50%", background: "#f5f5f7", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {playing
              ? <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true"><rect x="2" y="1" width="3" height="10" rx="1" fill="#1d1d1f" /><rect x="7" y="1" width="3" height="10" rx="1" fill="#1d1d1f" /></svg>
              : <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.5v9l7.5-4.5z" fill="#1d1d1f" /></svg>}
          </span>
        </span>
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, color: "#6e6e73" }}>Podcast</div>
        <div style={{ marginTop: 2, fontSize: 17, fontWeight: 600 }}>{podcast.name}</div>
        <div aria-hidden="true" style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 22, marginTop: 12 }}>
          {heights.map((h, i) => (
            <span key={i} style={{ display: "block", width: 3, height: `${h}%`, borderRadius: 2, background: playing ? "#1d1d1f" : "#c7c7cc", transformOrigin: "bottom", transition: "background .3s ease", animation: `wave ${0.8 + (i % 5) * 0.15}s ease-in-out ${i * 0.05}s infinite`, animationPlayState: ps }} />
          ))}
        </div>
        <a href={podcast.href} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 12, minHeight: 32, padding: "0 12px", borderRadius: 999, background: "#fff", fontSize: 13, fontWeight: 500 }}>
          Listen on Spotify
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg>
        </a>
      </div>
    </div>
  );
}
