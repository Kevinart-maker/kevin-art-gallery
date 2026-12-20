"use client";

import { useState } from "react";
import { motion, type Transition } from "motion/react";
import { site } from "@/lib/content";

/** Your photo from /public/avatar.png, with a grey circle until it's added. */
export default function Avatar({
  size = 48,
  layoutId,
  transition,
}: {
  size?: number;
  layoutId?: string;
  transition?: Transition;
}) {
  const [failed, setFailed] = useState(false);
  return (
    <motion.div
      layoutId={layoutId}
      transition={transition}
      style={{
        width: size,
        height: size,
        flex: "none",
        borderRadius: 9999,
        overflow: "hidden",
        background: "linear-gradient(135deg,#c7c7cc,#6e6e73)",
      }}
    >
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={site.avatar}
          alt={site.name}
          width={size}
          height={size}
          onError={() => setFailed(true)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            color: "transparent",
            fontSize: 0,
          }}
        />
      )}
    </motion.div>
  );
}
