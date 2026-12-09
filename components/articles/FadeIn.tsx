"use client";

import { motion } from "motion/react";

/** The same entrance the rest of the site uses. */
export function FadeIn({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ease: [0.22, 1, 0.36, 1], duration: 0.5 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
