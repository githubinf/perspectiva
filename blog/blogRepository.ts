import {
  BLOG_PAGE_SIZE,
  isArticlePublished,
  type BlogArticle,
  type BlogArticleQueryOptions,
  type BlogArticleStatus,
  type BlogArticleSummary,
  type BlogCategory,
  type BlogPaginatedResult,
  type BlogRepository,
} from './types.ts';
import { BLOG_CATEGORIES, getBlogCategoryBySlugSync } from './categories.ts';
import {
  BLOG_ARTICLE_INDEX,
  BLOG_ARTICLE_LOADERS,
  BLOG_INDEX_BY_SLUG,
  getPublishedArticleSummariesSync,
  getPublishedArticleSummaryBySlugSync,
  getPublishedCategoryCountsSync,
} from './articles/index.ts';

function paginateItems<T>(
  items: readonly T[],
  requestedPage = 1,
  requestedPageSize: number = BLOG_PAGE_SIZE
): BlogPaginatedResult<T> {
  const pageSize = Math.max(1, Math.floor(requestedPageSize));
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(Math.max(1, Math.floor(requestedPage)), totalPages);
  const startIndex = (page - 1) * pageSize;

  return {
    items: items.slice(startIndex, startIndex + pageSize),
    totalItems,
    page,
    pageSize,
    totalPages,
    hasPreviousPage: page > 1,
    hasNextPage: page < totalPages,
  };
}

function normalizeTag(tag: string): string {
  return tag
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

const MAX_EDITORIAL_DESTINATIONS = 4;
const STRUCTURAL_EXEMPT_AUTHOR_PATH = '/sobre-fg-perspectiva/';

function normalizeInternalPath(rawPath: string): string {
  const withoutQueryOrHash = rawPath.trim().split(/[?#]/)[0] ?? '';
  if (!withoutQueryOrHash) return '';
  const withLeadingSlash = withoutQueryOrHash.startsWith('/')
    ? withoutQueryOrHash
    : `/${withoutQueryOrHash}`;
  const collapsed = withLeadingSlash.replace(/\/{2,}/g, '/').toLowerCase();
  return collapsed === '/' ? '/' : collapsed.endsWith('/') ? collapsed : `${collapsed}/`;
}

function extractEditorialInlinePaths(article: BlogArticle): Set<string> {
  const inlinePaths = new Set<string>();
  const selfPath = normalizeInternalPath(article.path);

  for (const block of article.content) {
    if (block.type !== 'paragraph' || !Array.isArray(block.segments)) continue;
    for (const segment of block.segments) {
      if (segment.type !== 'link') continue;
      const normalized = normalizeInternalPath(segment.targetPath);
      if (!normalized) continue;
      if (normalized === STRUCTURAL_EXEMPT_AUTHOR_PATH) continue;
      if (normalized === selfPath) continue;
      inlinePaths.add(normalized);
    }
  }

  return inlinePaths;
}

/**
 * Default repository backed by structured TypeScript modules in `/blog/articles/`.
 * Strictly enforces publication state on every public read method.
 *
 * To migrate to another storage backend (e.g., Firestore, API, headless CMS) later,
 * create a new class implementing `BlogRepository` and pass it to `setBlogRepository()`.
 */
export class StaticFileBlogRepository implements BlogRepository {
  async getCategories(): Promise<BlogCategory[]> {
    return [...BLOG_CATEGORIES].sort((a, b) => a.order - b.order);
  }

  async getCategoryBySlug(slug: string): Promise<BlogCategory | null> {
    return getBlogCategoryBySlugSync(slug);
  }

  async getAllPublishedSummaries(): Promise<BlogArticleSummary[]> {
    return getPublishedArticleSummariesSync();
  }

  async getPublishedSummaries(
    options: BlogArticleQueryOptions = {}
  ): Promise<BlogPaginatedResult<BlogArticleSummary>> {
    let filtered = getPublishedArticleSummariesSync();

    if (options.categorySlug) {
      filtered = filtered.filter((a) => a.categorySlug === options.categorySlug);
    }

    if (typeof options.featured === 'boolean') {
      filtered = filtered.filter((a) => a.featured === options.featured);
    }

    if (options.tag) {
      const targetTag = normalizeTag(options.tag);
      filtered = filtered.filter((a) =>
        a.tags.some((t) => normalizeTag(t) === targetTag)
      );
    }

    return paginateItems(filtered, options.page ?? 1, options.pageSize ?? BLOG_PAGE_SIZE);
  }

  async getFeaturedPublishedSummaries(limit = 3): Promise<BlogArticleSummary[]> {
    const published = getPublishedArticleSummariesSync();
    return published.filter((a) => a.featured).slice(0, Math.max(0, limit));
  }

  async getPublishedArticleBySlug(slug: string): Promise<BlogArticle | null> {
    // Double-check publication status both on the index and on the loaded article body.
    const summary = getPublishedArticleSummaryBySlugSync(slug);
    if (!summary) return null;

    const loader = BLOG_ARTICLE_LOADERS[slug];
    if (!loader) return null;

    const loaded = await loader();
    return isArticlePublished(loaded) ? loaded : null;
  }

  async getRelatedPublishedArticles(slug: string, limit = 3): Promise<BlogArticleSummary[]> {
    const current = getPublishedArticleSummaryBySlugSync(slug);
    if (!current || limit <= 0) return [];

    // Load only the current article body to account for editorial inline links
    // without pulling other article bodies or `internal-links/` into the client bundle.
    const currentArticle = await this.getPublishedArticleBySlug(slug);
    if (!currentArticle) return [];

    const inlineTargets = extractEditorialInlinePaths(currentArticle);
    const remainingBudget = Math.max(0, MAX_EDITORIAL_DESTINATIONS - inlineTargets.size);
    const effectiveLimit = Math.min(Math.floor(limit), remainingBudget);
    if (effectiveLimit <= 0) return [];

    const published = getPublishedArticleSummariesSync().filter(
      (a) => a.slug !== slug && isArticlePublished(a)
    );
    const bySlug = new Map(published.map((a) => [a.slug, a]));
    const related: BlogArticleSummary[] = [];
    const seen = new Set<string>();

    const canSelect = (candidate: BlogArticleSummary): boolean => {
      if (seen.has(candidate.slug)) return false;
      const candidatePath = normalizeInternalPath(candidate.path);
      return !inlineTargets.has(candidatePath);
    };

    // 1. Explicitly curated related articles (only if published, eligible, and not inline-linked)
    for (const relSlug of currentArticle.relatedArticleSlugs) {
      const candidate = bySlug.get(relSlug);
      if (candidate && canSelect(candidate)) {
        related.push(candidate);
        seen.add(candidate.slug);
        if (related.length >= effectiveLimit) return related;
      }
    }

    // 2. Fallback to same category, prioritizing shared tags (only while budget remains)
    const currentTags = new Set(currentArticle.tags.map(normalizeTag));
    const candidates = published
      .filter(canSelect)
      .map((a) => {
        const sameCategory = a.categorySlug === currentArticle.categorySlug ? 10 : 0;
        const sharedTags = a.tags.reduce(
          (acc, tag) => acc + (currentTags.has(normalizeTag(tag)) ? 1 : 0),
          0
        );
        return { article: a, score: sameCategory + sharedTags };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    for (const entry of candidates) {
      if (!canSelect(entry.article)) continue;
      related.push(entry.article);
      seen.add(entry.article.slug);
      if (related.length >= effectiveLimit) break;
    }

    return related;
  }

  async getPublishedCategoryCounts(): Promise<Record<string, number>> {
    return getPublishedCategoryCountsSync();
  }

  async getPublishedSlugs(): Promise<string[]> {
    return getPublishedArticleSummariesSync().map((a) => a.slug);
  }

  async getActiveCategorySlugs(): Promise<string[]> {
    const counts = getPublishedCategoryCountsSync();
    return BLOG_CATEGORIES.filter((cat) => (counts[cat.slug] || 0) > 0).map(
      (cat) => cat.slug
    );
  }

  // --- Editorial/internal methods (must NEVER be exposed as public routes or sitemap entries) ---

  async getEditorialSummariesByStatus(
    status?: BlogArticleStatus
  ): Promise<BlogArticleSummary[]> {
    if (!status) return [...BLOG_ARTICLE_INDEX];
    return BLOG_ARTICLE_INDEX.filter((a) => a.status === status);
  }

  async getEditorialArticleBySlug(slug: string): Promise<BlogArticle | null> {
    if (!BLOG_INDEX_BY_SLUG[slug]) return null;
    const loader = BLOG_ARTICLE_LOADERS[slug];
    return loader ? loader() : null;
  }
}

let activeRepository: BlogRepository = new StaticFileBlogRepository();

export function getBlogRepository(): BlogRepository {
  return activeRepository;
}

/**
 * Dependency-injection hook enabling future replacement with a database or CMS repository.
 */
export function setBlogRepository(repository: BlogRepository): void {
  activeRepository = repository;
}

/**
 * Synchronous helper shortcuts for static SSG / sitemap / SEO modules
 * backed by the repository's lightweight index.
 */
export const blogIndexQueries = {
  getCategories: (): BlogCategory[] => [...BLOG_CATEGORIES].sort((a, b) => a.order - b.order),
  getCategoryBySlug: getBlogCategoryBySlugSync,
  getPublishedSummaries: getPublishedArticleSummariesSync,
  getPublishedSummaryBySlug: getPublishedArticleSummaryBySlugSync,
  getAnySummaryBySlug: (slug: string): BlogArticleSummary | null =>
    BLOG_INDEX_BY_SLUG[slug] ?? null,
  getPublishedCategoryCounts: getPublishedCategoryCountsSync,
};
