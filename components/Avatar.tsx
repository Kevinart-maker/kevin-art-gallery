"use client";

import { useState } from "react";
import { site } from "@/lib/content";

/** Your photo from /public/avatar.png, with a grey circle until it's added. */
export default function Avatar({ size = 48 }: { size?: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <div style={{ width: size, height: size, flex: "none", borderRadius: "50%", overflow: "hidden", background: "linear-gradient(135deg,#c7c7cc,#6e6e73)" }}>
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={site.avatar} alt={site.name} width={size} height={size} onError={() => setFailed(true)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", color: "transparent", fontSize: 0 }} />
      )}
    </div>
  );
}
