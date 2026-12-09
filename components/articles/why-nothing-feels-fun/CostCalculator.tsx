"use client";

import { useId, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

/*
 * Per-post read rates from X's pricing docs
 * (https://docs.x.com/x-api/getting-started/pricing):
 * your own posts (owned reads) $0.001, someone else's $0.005.
 * 765 posts at $0.001 is the ~77 cents a run from the article.
 */
const OWN_PER_POST = 0.001;
const STRANGER_PER_POST = 0.005;
const DEFAULT_POSTS = 765;

const MIN = 100;
const MAX = 5000;
const STEP = 1;

const usd = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });

const spring = { type: "spring", stiffness: 400, damping: 40 } as const;

export function CostCalculator() {
  const id = useId();
  const [posts, setPosts] = useState(DEFAULT_POSTS);

  const own = posts * OWN_PER_POST;
  const stranger = posts * STRANGER_PER_POST;
  const maxCost = MAX * STRANGER_PER_POST;

  return (
    <div className="sm:rounded-[16px] sm:border border-y sm:border-y border-border bg-black/[0.03] dark:bg-white/[0.04] px-6 sm:px-[24px] py-[24px] flex flex-col gap-[24px] font-sans">
      <div className="flex flex-col gap-[12px]">
        <div className="flex items-baseline justify-between gap-[12px]">
          <label htmlFor={id} className="text-[14px] text-foreground">
            Posts
          </label>
          <output htmlFor={id} className="text-[24px] font-semibold text-black dark:text-white tabular-nums tracking-[-0.02em]">
            {posts.toLocaleString("en-US")}
          </output>
        </div>
        <input
          id={id}
          type="range"
          min={MIN}
          max={MAX}
          step={STEP}
          value={posts}
          onChange={(e) => setPosts(Number(e.target.value))}
          className="w-full h-[28px] cursor-pointer accent-black dark:accent-white"
        />
      </div>

      <div className="flex flex-col gap-[16px]">
        <Row label="Your own account" value={own} max={maxCost} tone="light" />
        <Row label="Someone else's" value={stranger} max={maxCost} tone="dark" />
      </div>

      <p className="text-[14px] leading-[1.6] text-foreground opacity-80">
        If 1,000 people made one, that&apos;s{" "}
        <span className="font-medium text-black dark:text-white tabular-nums">{usd(stranger * 1000)}</span> for
        something shared for free.
      </p>
    </div>
  );
}

function Row({ label, value, max, tone }: { label: string; value: number; max: number; tone: "light" | "dark" }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex flex-col gap-[6px]">
      <div className="flex items-baseline justify-between">
        <span className="text-[14px] text-foreground">{label}</span>
        <span className="text-[16px] font-medium text-black dark:text-white tabular-nums">{usd(value)}</span>
      </div>
      <div className="h-[10px] rounded-full bg-border/60 overflow-hidden">
        <motion.div
          className={
            tone === "dark"
              ? "h-full rounded-full bg-[#202125] dark:bg-white"
              : "h-full rounded-full bg-[#202125]/35 dark:bg-white/40"
          }
          initial={false}
          animate={{ width: `${Math.max(1.5, (value / max) * 100)}%` }}
          transition={reduce ? { duration: 0 } : spring}
        />
      </div>
    </div>
  );
}
