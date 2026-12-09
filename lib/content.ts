// Everything you'll want to edit lives here.

export type DemoKind = "toggle" | "dots" | "bar" | "ring" | "steps" | "feed";

export type Piece = {
  slug: string;
  kind: DemoKind;
  title: string;
  desc: string;
  year: number;
  builtFor?: string;
  hasWriteup?: boolean;
};

export const site = {
  name: "Kevin Odeyemi",
  role: "Design Engineer",
  age: 19,
  intro: "I help ambitious leaders design and build products for the future.",
  introSoft: "I care about craft, and about work that makes people feel something.",
  email: "contact@kevinodeyemi.com",
  bookCall: "#", // TODO: your cal.com link
  avatar: "/avatar.png", // TODO: drop your photo in /public/avatar.png
};

export type Project = {
  title: string;
  screen: string;
  meta: string;
  href: string;
  cta: string;
  video?: string;
  poster?: string;
  image?: string;
};

export const projects: Project[] = [
  {
    title: "Tachy",
    screen: "Dashboard",
    meta: "Invoicing for freelancers",
    href: "/projects/tachy",
    cta: "See case study",
    video: "/tachy-preview.mp4",
    poster: "/tachy-preview-poster.jpg",
  },
];

export const pieces: Piece[] = [
  { slug: "payment-approval", kind: "toggle", title: "Payment approval", desc: "How an agent asks before it moves money.", year: 2026, builtFor: "Tachy", hasWriteup: true },
  { slug: "agent-thinking", kind: "dots", title: "Agent thinking", desc: "What waiting on an agent looks like.", year: 2026 },
  { slug: "spend-limit", kind: "bar", title: "Spend limit", desc: "Setting how much an agent can spend.", year: 2026 },
  { slug: "undo-window", kind: "ring", title: "Undo window", desc: "Five seconds to take a payment back.", year: 2026, builtFor: "Tachy" },
  { slug: "milestone-progress", kind: "steps", title: "Milestone progress", desc: "Watching a client pay, step by step.", year: 2026, builtFor: "Tachy" },
  { slug: "overnight-feed", kind: "feed", title: "Overnight feed", desc: "What your agent did while you slept.", year: 2026 },
];

export type WorkItem = {
  name: string;
  note: string;
  href?: string;
};

export const work: WorkItem[] = [
  { name: "Tachy", note: "Founder", href: "/projects/tachy" },
  { name: "Clabed", note: "Design engineer" },
  { name: "Madestays", note: "Software engineer" },
];

// Articles live in data/articles.ts

export const socials = [
  { name: "X", handle: "@odeyemikevin", href: "https://x.com/odeyemikevin", top: true },
  { name: "LinkedIn", handle: "odeyemikevin", href: "https://www.linkedin.com/in/odeyemikevin" },
  { name: "GitHub", handle: "kevinart-maker", href: "https://github.com/kevinart-maker" },
  { name: "Instagram", handle: "@kevinodeyemi", href: "https://www.instagram.com/kevinodeyemi" },
  { name: "TikTok", handle: "@odeyemikevin", href: "https://www.tiktok.com/@odeyemikevin" },
];

export const podcast = {
  name: "Why This Universe",
  href: "#", // TODO: Spotify link
};

// Hovering a row shows its photo. `wide` keeps landscape photos their shape.
export const rightNow = [
  { label: "Building", value: "Tachy", img: "/me/building.jpg" },
  { label: "Learning", value: "Guitar, aiming for rock", img: "/me/guitar.jpg" },
  { label: "Part of", value: "HCI Reading Club", img: "/me/hci.jpg", wide: true },
  { label: "Curious about", value: "CERN, gene editing" },
  { label: "Proud of", value: "Top 5 at a SpaceX hackathon", img: "/me/spacex.jpg" },
];

// Stories on the profile photo (Me page)
export const stories = [
  { src: "/me/building.jpg", alt: "Kevin presenting Tachy", caption: "Building Tachy" },
  { src: "/me/hci.jpg", alt: "Kevin with the HCI Reading Club", caption: "HCI Reading Club", wide: true },
  { src: "/me/spacex.jpg", alt: "Kevin speaking at the SpaceX hackathon", caption: "SpaceX hackathon" },
];

export const pad = (n: number) => String(n).padStart(2, "0");
