"use client";

import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "motion/react";
import { subscribeAction } from "@/app/actions/subscribe";
import { sound } from "./stickman/sound";

/** Newsletter signup: adds you to Loops and sends the welcome email through Resend (see app/actions/subscribe.ts). */
export default function SubscribeForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const state = pending ? "loading" : status;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pending || status === "success") return;
    const fd = new FormData();
    fd.append("email", email);
    start(async () => {
      const res = await subscribeAction(fd);
      sound.play(res.error ? "error" : "success");
      if (res.error) { setStatus("error"); setError(res.error); }
      else { setStatus("success"); setEmail(""); setTimeout(() => setStatus("idle"), 5000); }
    });
  };

  const icon = {
    idle: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>,
    error: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>,
    loading: <span style={{ width: 12, height: 12, borderRadius: "50%", border: "2px solid rgba(255,255,255,.35)", borderTopColor: "#fff", animation: "spin .7s linear infinite", display: "block" }} />,
    success: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10" /></svg>,
  }[state];

  return (
    <div style={{ maxWidth: 340 }}>
      <form onSubmit={submit} style={{ position: "relative" }}>
        <label htmlFor="email" className="sr-only">Email</label>
        <input
          id="email" type="email" required value={email}
          onChange={(e) => { setEmail(e.target.value); if (status === "error") setStatus("idle"); }}
          disabled={pending || status === "success"}
          placeholder={status === "success" ? "You're on the list" : "you@email.com"}
          style={{ width: "100%", height: 44, padding: "0 52px 0 16px", border: "none", borderRadius: 14, background: "#f5f5f7", fontSize: 15, outline: "none" }}
        />
        <motion.button
          type="submit" aria-label="Subscribe" whileTap={{ scale: 0.92 }}
          disabled={pending || status === "success"}
          style={{ position: "absolute", right: 8, top: 8, width: 28, height: 28, border: "none", borderRadius: "50%", background: "#1d1d1f", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", overflow: "hidden" }}
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={state} initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }} style={{ display: "flex" }}>
              {icon}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </form>
      <AnimatePresence>
        {status === "success" && (
          <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} style={{ margin: "8px 0 0 4px", fontSize: 13, color: "#6e6e73" }}>
            You&apos;re in. Check your inbox.
          </motion.p>
        )}
        {status === "error" && (
          <motion.p role="alert" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} style={{ margin: "8px 0 0 4px", fontSize: 13, color: "#1d1d1f" }}>
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}
