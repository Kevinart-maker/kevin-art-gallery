"use client";

import Link from "next/link";
import { motion, type Transition } from "motion/react";
import StoryAvatar from "@/components/StoryAvatar";
import { site } from "@/lib/content";

export const profileMorphTransition: Transition = {
  type: "spring",
  stiffness: 340,
  damping: 32,
  mass: 0.9,
};

export default function ProfileHeader({ variant }: { variant: "home" | "me" }) {
  const isMe = variant === "me";
  const avatar = (
    <StoryAvatar
      size={isMe ? 60 : 56}
      layoutId="profile-avatar"
      transition={profileMorphTransition}
    />
  );
  const text = (
    <div>
      <motion.div
        layoutId="profile-name"
        layout="position"
        transition={profileMorphTransition}
        style={{ fontSize: 15, fontWeight: 500, width: "fit-content" }}
      >
        <span data-line="" style={{ display: "block" }}>{site.name}</span>
      </motion.div>
      <div
        style={{
          marginTop: 1,
          fontSize: 14,
          color: "#6e6e73",
          display: "flex",
          alignItems: "baseline",
        }}
      >
        <motion.span
          layoutId="profile-role"
          layout="position"
          transition={profileMorphTransition}
          style={{ display: "inline-block" }}
        >
          <span data-solid="">{site.role}</span>
        </motion.span>
        {isMe && (
          <motion.span
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          >
            , {site.age}
          </motion.span>
        )}
      </div>
    </div>
  );

  if (isMe) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {avatar}
        {text}
      </div>
    );
  }

  // Home: the photo opens the stories, the name goes to the Me page.
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20 }}>
      {avatar}
      <Link href="/me" style={{ display: "inline-flex", minHeight: 44, alignItems: "center" }}>
        {text}
      </Link>
    </div>
  );
}
