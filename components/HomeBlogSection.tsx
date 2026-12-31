import React, { useEffect, useState } from 'react';
import { ArrowRight, Newspaper } from 'lucide-react';
import { Link } from '../router.tsx';
import { BlogArticleCard } from './blog/index.ts';
import { getPublishedArticleSummariesSync } from '../blog/articles/index.ts';
import { BLOG_CATEGORIES } from '../blog/categories.ts';
import { isArticlePublished, type BlogArticleSummary } from '../blog/types.ts';

export const HOME_BLOG_MAX_ITEMS = 3;

const CATEGORY_NAME_MAP: Readonly<Record<string, string>> = Object.fromEntries(
  BLOG_CATEGORIES.map((category) => [category.slug, category.name])
);

function getEligiblePublishedArticles(
  items: readonly BlogArticleSummary[]
): BlogArticleSummary[] {
  const seenKeys = new Set<string>();
  const eligible: BlogArticleSummary[] = [];

  for (const item of items) {
    if (!item || !isArticlePublished(item)) continue;
    if (!item.slug || !item.title || !item.path) continue;

    const dedupeKey = item.id || item.slug;
    if (seenKeys.has(dedupeKey) || seenKeys.has(item.slug)) continue;

    seenKeys.add(dedupeKey);
    seenKeys.add(item.slug);
    eligible.push(item);
  }

  return eligible;
}

/**
 * Fisher-Yates (Durstenfeld) shuffle to select up to `count` unique published
 * articles randomly without replacement. Pure function for testability.
 */
export function selectRandomPublishedArticles(
  items: readonly BlogArticleSummary[],
  count: number = HOME_BLOG_MAX_ITEMS,
  randomFn: () => number = Math.random
): BlogArticleSummary[] {
  if (count <= 0) return [];

  const eligible = getEligiblePublishedArticles(items);
  if (eligible.length <= count) return [...eligible];

  const pool = [...eligible];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(randomFn() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  return pool.slice(0, count);
}

// Deterministic baseline for SSG prerendering and initial client hydration.
const DEFAULT_HOME_ARTICLES: BlogArticleSummary[] = getEligiblePublishedArticles(
  getPublishedArticleSummariesSync()
).slice(0, HOME_BLOG_MAX_ITEMS);

const HomeBlogSection: React.FC = () => {
  const [articles, setArticles] = useState<BlogArticleSummary[]>(DEFAULT_HOME_ARTICLES);

  useEffect(() => {
    // Rotate randomly once per browser page load/reload after hydration.
    // No persistence in localStorage/sessionStorage.
    setArticles(
      selectRandomPublishedArticles(getPublishedArticleSummariesSync(), HOME_BLOG_MAX_ITEMS)
    );
  }, []);

  if (articles.length === 0) {
    return null;
  }

  return (
    <section
      id="home-blog"
      tabIndex={-1}
      aria-labelledby="home-blog-heading"
      className="py-20 md:py-24 bg-[#fbfcfb] border-b border-[#dae7df]/50 scroll-mt-20 outline-none"
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-[11.5px] uppercase tracking-wider font-semibold text-[#174532] bg-[#dae7df]/30 px-3.5 py-1 rounded-full border border-[#dae7df] inline-block mb-4">
            Blog Editorial
          </span>
          <h2
            id="home-blog-heading"
            className="text-h2-lg font-bold font-serif text-[#174532] mb-5 leading-tight"
          >
            Lecturas del <span className="italic font-serif text-[#4db380]">Blog</span>
          </h2>
          <p className="text-body text-[#1b1b1b]/70 font-normal leading-relaxed">
            Análisis, guías y marcos prácticos sobre arquitectura digital, contenidos, marketing, monetización e inteligencia artificial.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 mb-12">
          {articles.map((article) => (
            <BlogArticleCard
              key={article.id || article.slug}
              article={article}
              categoryName={CATEGORY_NAME_MAP[article.categorySlug]}
              variant="standard"
            />
          ))}
        </div>

        <div className="text-center pt-4">
          <Link
            href="/blog/"
            className="inline-flex items-center justify-center gap-2.5 px-7 py-3 bg-white text-[#174532] border border-[#174532]/25 hover:border-[#4db380] hover:bg-[#dae7df]/20 font-semibold text-[14.5px] rounded-md transition-colors shadow-xs"
          >
            <Newspaper className="w-4 h-4 text-[#4db380]" aria-hidden="true" />
            <span>Explorar todos los artículos</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HomeBlogSection;
