"use client";

import { memo } from "react";
import type { DemoKind } from "@/lib/content";
import Passport from "./passport/Passport";

/**
 * A 400x280 interaction for the gallery wall, where it loops forever on its own.
 * `live` gives the full playable version for the top of its process page.
 * Add a branch here for each new `kind`.
 */
function Demo({ kind, live = false }: { kind: DemoKind; live?: boolean }) {
  if (kind === "passport") {
    if (live) return <Passport />;
    return (
      <div style={{ width: 400, height: 280, display: "flex", justifyContent: "center", overflow: "hidden", color: "#1d1d1f" }}>
        <div style={{ flex: "none", marginTop: 14, transform: "scale(.56)", transformOrigin: "top center" }}><Passport auto /></div>
      </div>
    );
  }
  return null;
}

export default memo(Demo);
