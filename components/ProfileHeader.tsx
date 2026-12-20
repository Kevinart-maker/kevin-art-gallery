"use client";

import Link from "next/link";
import { motion, type Transition } from "motion/react";
import Avatar from "@/components/Avatar";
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
  const content = (
    <>
      {isMe ? (
        <StoryAvatar
          size={60}
          layoutId="profile-avatar"
          transition={profileMorphTransition}
        />
      ) : (
        <Avatar
          size={48}
          layoutId="profile-avatar"
          transition={profileMorphTransition}
        />
      )}
      <div>
        <motion.div
          layoutId="profile-name"
          layout="position"
          transition={profileMorphTransition}
          style={{ fontSize: 15, fontWeight: 500, width: "fit-content" }}
        >
          {site.name}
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
            {site.role}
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
    </>
  );

  if (isMe) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {content}
      </div>
    );
  }

  return (
    <Link
      href="/me"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        marginBottom: 20,
      }}
    >
      {content}
    </Link>
  );
}
