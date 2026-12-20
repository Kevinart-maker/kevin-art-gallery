// Everything you'll want to edit lives here.

export type DemoKind = "passport";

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
  bookCall: "https://cal.com/odeyemikevin/15min",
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
    meta: "Invoices replaced with live payment links",
    href: "/projects/tachy",
    cta: "See case study",
    video: "/tachy-preview.mp4",
    poster: "/tachy-preview-poster.jpg",
  },
];

export const pieces: Piece[] = [
  { slug: "agent-passport", kind: "passport", title: "Agent passport", desc: "An ID badge for AI agents, so each one only does its own job.", year: 2026, hasWriteup: true },
];

// Case studies in reading order. The bottom of each one links to the next.
export const caseStudies = [
  ...projects.map((p) => ({ href: p.href, title: p.title, desc: p.meta })),
  ...pieces.map((p) => ({ href: `/interactions/${p.slug}`, title: p.title, desc: p.desc })),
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
  name: "Why This Universe?",
  episode: "Ep. 53 · Why We Need a Theory of Quantum Gravity",
  href: "https://open.spotify.com/episode/1LorMm7F7Qg2egGsvPnzsJ?si=17e4b32eb7ae4f6d",
  audio: "https://www.buzzsprout.com/1162613/episodes/11306634-53-why-we-need-a-theory-of-quantum-gravity.mp3",
  cover: "/me/why-this-universe.jpg",
  duration: 1694,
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
