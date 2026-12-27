import { isArticlePublished } from './types.ts';
import { blogIndexQueries } from './blogRepository.ts';
import { getBlogPageMeta } from './blogSeo.ts';

const BLOG_SITE_BASE_URL = 'https://fgperspectiva.vercel.app';

/**
 * Returns strictly indexable canonical URLs for the editorial blog.
 *
 * Guarantees:
 * - Draft, in_review, and archived articles are NEVER returned.
 * - Empty categories and `/blog/` itself are excluded while 0 articles are published.
 * - `/blog/admin/` and paginated `/pagina/[n]/` routes are never included.
 * - Every returned URL is double-checked against `getBlogPageMeta()`.
 */
export function getBlogSitemapUrls(): string[] {
  const publishedArticles = blogIndexQueries.getPublishedSummaries().filter(isArticlePublished);
  if (publishedArticles.length === 0) {
    return [];
  }

  const candidatePaths: string[] = ['/blog/'];

  const categoryCounts = blogIndexQueries.getPublishedCategoryCounts();
  for (const category of blogIndexQueries.getCategories()) {
    if ((categoryCounts[category.slug] || 0) > 0) {
      candidatePaths.push(category.path);
    }
  }

  for (const article of publishedArticles) {
    candidatePaths.push(article.path);
  }

  const validUrls: string[] = [];
  const seen = new Set<string>();

  for (const path of candidatePaths) {
    const meta = getBlogPageMeta(path);
    if (!meta || meta.noindex === true) continue;

    const expectedCanonical = `${BLOG_SITE_BASE_URL}${path}`;
    if (meta.canonical !== expectedCanonical) continue;

    if (!seen.has(meta.canonical)) {
      seen.add(meta.canonical);
      validUrls.push(meta.canonical);
    }
  }

  return validUrls;
}

/**
 * Returns published-only blog paths ready to be consumed by SSG prerendering in Stage 3.
 */
export function getBlogPrerenderPaths(): string[] {
  return getBlogSitemapUrls().map((url) => url.replace(BLOG_SITE_BASE_URL, '') || '/blog/');
}
