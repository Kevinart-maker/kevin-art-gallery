"use client";

import { useEffect, useRef, useState } from "react";
import { podcast } from "@/lib/content";

const heights = [40, 70, 55, 90, 60, 35, 80, 65, 45, 95, 50, 70, 30, 85, 60, 40, 75, 55, 90, 45, 65, 35, 80, 50];

function fmtTime(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

/** Tap the disc to stream the episode; click the waveform to seek. */
export default function PodcastCard() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(podcast.duration);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setPlaying(true);
    const onPause = () => { setPlaying(false); setLoading(false); };
    const onWaiting = () => setLoading(true);
    const onPlaying = () => { setPlaying(true); setLoading(false); };
    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) setDuration(audio.duration);
    };
    const onEnded = () => { setPlaying(false); setLoading(false); setCurrentTime(0); };
    const onError = () => { setPlaying(false); setLoading(false); };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("waiting", onWaiting);
    audio.addEventListener("playing", onPlaying);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.pause();
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("waiting", onWaiting);
      audio.removeEventListener("playing", onPlaying);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
    };
  }, []);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      setLoading(true);
      try {
        await audio.play();
      } catch {
        setLoading(false);
        setPlaying(false);
      }
    } else {
      audio.pause();
    }
  };

  const seekToRatio = (ratio: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    const clamped = Math.max(0, Math.min(1, ratio));
    const target = clamped * duration;
    audio.currentTime = target;
    setCurrentTime(target);
  };

  const onWaveformClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    seekToRatio((e.clientX - rect.left) / rect.width);
  };

  const onWaveformKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      seekToRatio((currentTime + 15) / duration);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      seekToRatio((currentTime - 15) / duration);
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      void toggle();
    }
  };

  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;
  const ps = playing ? "running" : "paused";

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20, padding: 18, borderRadius: 22, background: "#f5f5f7", overflow: "hidden" }}>
      <audio ref={audioRef} src={podcast.audio} preload="metadata" />

      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? `Pause ${podcast.name}` : `Play ${podcast.episode}`}
        style={{ position: "relative", width: 96, height: 96, flex: "none", border: "none", padding: 0, background: "transparent", cursor: "pointer" }}
      >
        <span style={{ position: "absolute", inset: 0, borderRadius: "50%", border: "1px dashed #c7c7cc", animation: "spin 6s linear infinite", animationPlayState: ps }}>
          <span style={{ position: "absolute", left: "50%", top: -3, width: 6, height: 6, marginLeft: -3, borderRadius: "50%", background: "#1d1d1f" }} />
        </span>

        <span
          style={{
            position: "absolute",
            inset: 6,
            borderRadius: "50%",
            overflow: "hidden",
            background: "#1d1d1f",
            boxShadow: "inset 0 0 0 1px rgba(0,0,0,.18), 0 4px 12px rgba(0,0,0,.12)",
            animation: "spin 8s linear infinite",
            animationPlayState: ps,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={podcast.cover}
            alt=""
            style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
          />
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: "radial-gradient(circle at 30% 30%, rgba(255,255,255,.22) 0%, rgba(255,255,255,0) 45%, rgba(0,0,0,.22) 100%)",
              pointerEvents: "none",
            }}
          />
          <span aria-hidden="true" style={{ position: "absolute", inset: "20%", borderRadius: "50%", border: "1px solid rgba(255,255,255,.18)", pointerEvents: "none" }} />
        </span>

        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: 28,
            height: 28,
            transform: "translate(-50%, -50%)",
            borderRadius: "50%",
            background: "rgba(245,245,247,.94)",
            boxShadow: "0 1px 4px rgba(0,0,0,.24)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {loading ? (
            <svg width="11" height="11" viewBox="0 0 16 16" style={{ animation: "spin .8s linear infinite" }}>
              <circle cx="8" cy="8" r="6" fill="none" stroke="#1d1d1f" strokeWidth="2" strokeDasharray="24 14" strokeLinecap="round" />
            </svg>
          ) : playing ? (
            <svg width="10" height="10" viewBox="0 0 12 12">
              <rect x="2" y="1.5" width="3" height="9" rx="1" fill="#1d1d1f" />
              <rect x="7" y="1.5" width="3" height="9" rx="1" fill="#1d1d1f" />
            </svg>
          ) : (
            <svg width="10" height="10" viewBox="0 0 12 12" style={{ marginLeft: 1 }}>
              <path d="M3 1.5v9l7.5-4.5z" fill="#1d1d1f" />
            </svg>
          )}
        </span>
      </button>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 12, color: "#6e6e73" }}>Podcast</div>
        <div style={{ marginTop: 1, fontSize: 17, fontWeight: 600, lineHeight: 1.25 }}>{podcast.name}</div>
        <div
          title={podcast.episode}
          style={{
            marginTop: 2,
            fontSize: 13,
            color: "#6e6e73",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {podcast.episode}
        </div>

        <div
          role="slider"
          tabIndex={0}
          aria-label="Seek episode"
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          aria-valuetext={`${fmtTime(currentTime)} of ${fmtTime(duration)}`}
          onClick={onWaveformClick}
          onKeyDown={onWaveformKeyDown}
          style={{ display: "inline-flex", alignItems: "flex-end", gap: 3, height: 22, marginTop: 12, cursor: "pointer" }}
        >
          {heights.map((h, i) => {
            const played = progress > 0 && (i + 0.5) / heights.length <= progress;
            return (
              <span
                key={i}
                style={{
                  display: "block",
                  width: 3,
                  height: `${h}%`,
                  borderRadius: 2,
                  background: played || (playing && progress === 0) ? "#1d1d1f" : "#c7c7cc",
                  transformOrigin: "bottom",
                  transition: "background .2s ease",
                  animation: `wave ${0.8 + (i % 5) * 0.15}s ease-in-out ${i * 0.05}s infinite`,
                  animationPlayState: ps,
                }}
              />
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10, marginTop: 12 }}>
          <a href={podcast.href} target="_blank" rel="noreferrer" style={{ display: "inline-flex", alignItems: "center", gap: 6, minHeight: 32, padding: "0 12px", borderRadius: 999, background: "#fff", fontSize: 13, fontWeight: 500 }}>
            Listen on Spotify
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9" /></svg>
          </a>
          <span style={{ fontSize: 12, color: "#6e6e73", fontVariantNumeric: "tabular-nums" }}>
            {fmtTime(currentTime)} / {fmtTime(duration)}
          </span>
        </div>
      </div>
    </div>
  );
}
