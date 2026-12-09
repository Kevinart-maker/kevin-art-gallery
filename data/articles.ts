export type Article = {
  slug: string;
  title: string;
  /** Display date, matching the interactions list format. */
  date: string;
  /** ISO date for <time> and metadata. */
  dateISO: string;
  author: string;
  authorUrl: string;
  excerpt: string;
  /** Optional cover for social cards, e.g. a frame from the wormhole. */
  cover?: string;
};

export const articles: Article[] = [
  {
    slug: "why-nothing-feels-fun-anymore",
    title: "Why nothing feels fun anymore",
    date: "Nov 15, 2026",
    dateISO: "2026-11-15",
    author: "Kevin Odeyemi",
    authorUrl: "https://x.com/odeyemikevin",
    excerpt:
      "Trying something small and silly has become expensive. What I built instead: a year as neurons, a wormhole, and no login.",
  },
];

export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug);
}
