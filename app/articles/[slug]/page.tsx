import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { articles, getArticle } from "@/data/articles";
import { articleBodies } from "@/components/articles/registry";
import { FadeIn } from "@/components/articles/FadeIn";
import ReadingLayout from "@/components/ReadingLayout";

export const dynamicParams = false;

export function generateStaticParams() {
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      publishedTime: article.dateISO,
      authors: [article.author],
      ...(article.cover ? { images: [article.cover] } : {}),
    },
    twitter: {
      card: article.cover ? "summary_large_image" : "summary",
      title: article.title,
      description: article.excerpt,
      creator: "@odeyemikevin",
    },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  const Body = articleBodies[slug];
  if (!article || !Body) notFound();

  return (
    <ReadingLayout
      back={{ href: "/articles", label: "Writing" }}
      othersLabel="Other articles"
      others={articles.map((a) => ({ href: `/articles/${a.slug}`, title: a.title, desc: a.date, current: a.slug === slug }))}
    >
      <FadeIn>
        <article>
          <header id="intro" data-chapter="Intro" className="flex flex-col gap-[8px] mb-[8px]" style={{ scrollMarginTop: 72 }}>
            <h1 className="text-[16px] font-medium tracking-[-0.04em] text-[#1d1d1f]">
              {article.title} <span className="text-[#86868b] font-normal">({article.dateISO.slice(0, 4)})</span>
            </h1>
            <p className="text-[16px] leading-[1.5] text-[#6e6e73]">{article.excerpt}</p>
            <p className="text-[14px] text-[#6e6e73]">
              <time dateTime={article.dateISO}>{article.date}</time>
              {" · "}
              <a href={article.authorUrl} target="_blank" rel="noopener noreferrer" className="hover:underline decoration-border underline-offset-4">
                {article.author}
              </a>
            </p>
          </header>
          <Body />
        </article>
      </FadeIn>
    </ReadingLayout>
  );
}
