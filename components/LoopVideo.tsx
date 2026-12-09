"use client";

import { useEffect, useRef } from "react";

type LoopVideoProps = {
  src: string;
  poster?: string;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
};

export default function LoopVideo({ src, poster, ariaLabel, className, style }: LoopVideoProps) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    v.defaultMuted = true;
    v.loop = true;
    const play = () => {
      v.play().catch(() => {});
    };
    play();
    v.addEventListener("canplay", play);
    return () => v.removeEventListener("canplay", play);
  }, [src]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      autoPlay
      loop
      muted
      playsInline
      preload="auto"
      disablePictureInPicture
      aria-label={ariaLabel}
      className={className}
      style={style}
      onEnded={(e) => {
        const v = e.currentTarget;
        v.currentTime = 0;
        v.play().catch(() => {});
      }}
    />
  );
}
