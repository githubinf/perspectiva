import { isArticlePublished, type BlogArticleSummary } from './types.ts';
import { BLOG_CATEGORIES_BY_SLUG } from './categories.ts';
import { blogIndexQueries } from './blogRepository.ts';

const BLOG_SEARCH_STOPWORDS = new Set([
  'a',
  'al',
  'como',
  'con',
  'de',
  'del',
  'el',
  'en',
  'la',
  'las',
  'los',
  'o',
  'para',
  'por',
  'que',
  'sobre',
  'su',
  'tu',
  'un',
  'una',
  'unas',
  'unos',
  'y',
]);

export interface BlogSearchResult {
  article: BlogArticleSummary;
  categoryName: string;
  score: number;
}

export interface BlogSearchOptions {
  categorySlug?: string;
  limit?: number;
}

export function normalizeBlogSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenizeQuery(normalizedQuery: string): string[] {
  return normalizedQuery
    .split(' ')
    .filter((token) => token.length >= 2 && !BLOG_SEARCH_STOPWORDS.has(token));
}

/**
 * Standalone editorial search over strictly published blog articles.
 * Completely independent from HomeBookSearch, FEATURED_BOOKS, and ALL_BOOKS.
 */
export function searchPublishedBlogArticles(
  rawQuery: string,
  options: BlogSearchOptions = {}
): BlogSearchResult[] {
  const normalizedQuery = normalizeBlogSearchText(rawQuery);
  if (!normalizedQuery) return [];

  const tokens = tokenizeQuery(normalizedQuery);
  if (tokens.length === 0) return [];

  const published = blogIndexQueries.getPublishedSummaries().filter((article) => {
    if (!isArticlePublished(article)) return false;
    if (options.categorySlug && article.categorySlug !== options.categorySlug) {
      return false;
    }
    return true;
  });

  const results: BlogSearchResult[] = [];

  for (const article of published) {
    const categoryName = BLOG_CATEGORIES_BY_SLUG[article.categorySlug]?.name || '';
    const title = normalizeBlogSearchText(article.title);
    const subtitle = normalizeBlogSearchText(article.subtitle || '');
    const excerpt = normalizeBlogSearchText(article.excerpt);
    const tags = normalizeBlogSearchText(article.tags.join(' '));
    const category = normalizeBlogSearchText(categoryName);

    const combined = `${title} ${subtitle} ${excerpt} ${tags} ${category}`;
    let score = 0;

    if (title.includes(normalizedQuery)) score += 30;
    else if (combined.includes(normalizedQuery)) score += 12;

    let matchedTokens = 0;
    for (const token of tokens) {
      let tokenMatched = false;
      if (title.includes(token)) {
        score += 10;
        tokenMatched = true;
      }
      if (tags.includes(token)) {
        score += 6;
        tokenMatched = true;
      }
      if (subtitle.includes(token)) {
        score += 5;
        tokenMatched = true;
      }
      if (category.includes(token)) {
        score += 4;
        tokenMatched = true;
      }
      if (excerpt.includes(token)) {
        score += 3;
        tokenMatched = true;
      }
      if (tokenMatched) matchedTokens += 1;
    }

    if (matchedTokens === tokens.length) {
      score += 8;
    }

    if (score > 0 && matchedTokens > 0) {
      results.push({ article, categoryName, score });
    }
  }

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const tA = a.article.publishedAt ? Date.parse(a.article.publishedAt) : 0;
    const tB = b.article.publishedAt ? Date.parse(b.article.publishedAt) : 0;
    return tB - tA;
  });

  if (options.limit && options.limit > 0) {
    return results.slice(0, options.limit);
  }
  return results;
}
