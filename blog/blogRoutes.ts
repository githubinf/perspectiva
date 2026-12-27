import { BLOG_PAGE_SIZE, isArticlePublished, type BlogRepository } from './types.ts';
import { isValidBlogCategorySlug } from './categories.ts';
import { blogIndexQueries, getBlogRepository } from './blogRepository.ts';
import type { BlogHomeInitialData } from '../components/views/blog/BlogHomeView.tsx';
import type { BlogCategoryInitialData } from '../components/views/blog/BlogCategoryView.tsx';
import type { BlogArticleInitialData } from '../components/views/blog/BlogArticleView.tsx';

export type BlogRouteInitialData =
  | { type: 'home'; data: BlogHomeInitialData }
  | { type: 'category'; data: BlogCategoryInitialData }
  | { type: 'article'; data: BlogArticleInitialData };

export type MatchedBlogRoute =
  | { type: 'home'; pageNumber: number; path: string }
  | { type: 'category'; categorySlug: string; pageNumber: number; path: string }
  | { type: 'article'; articleSlug: string; path: string }
  | { type: 'not-found'; path: string };

function normalizeBlogPathname(rawPath: string): string {
  const clean = (rawPath.split('?')[0].split('#')[0] || '/').trim();
  if (!clean || clean === '/') return '/';
  const withLeading = clean.startsWith('/') ? clean : `/${clean}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
}

/**
 * Parses any `/blog/...` pathname into one of the five supported editorial URL patterns.
 * Preserves compatibility with the app's trailing-slash `normalizePath()` convention.
 */
export function matchBlogRoute(rawPath: string): MatchedBlogRoute | null {
  const path = normalizeBlogPathname(rawPath);
  if (path !== '/blog/' && !path.startsWith('/blog/')) {
    return null;
  }

  if (path === '/blog/') {
    return { type: 'home', pageNumber: 1, path };
  }

  const homePageMatch = path.match(/^\/blog\/pagina\/([1-9]\d*)\/$/);
  if (homePageMatch) {
    return { type: 'home', pageNumber: Number(homePageMatch[1]), path };
  }

  const categoryMatch = path.match(
    /^\/blog\/categoria\/([a-z0-9-]+)(?:\/pagina\/([1-9]\d*))?\/$/
  );
  if (categoryMatch) {
    return {
      type: 'category',
      categorySlug: categoryMatch[1],
      pageNumber: categoryMatch[2] ? Number(categoryMatch[2]) : 1,
      path,
    };
  }

  const articleMatch = path.match(/^\/blog\/articulo\/([a-z0-9-]+)\/$/);
  if (articleMatch) {
    return { type: 'article', articleSlug: articleMatch[1], path };
  }

  return { type: 'not-found', path };
}

/**
 * Returns the static always-valid blog routes (portada + 6 editorial categories)
 * for registration in `VALID_ROUTE_PATHS` without exposing drafts or invalid slugs.
 */
export function getValidStaticBlogRoutePaths(): string[] {
  return [
    '/blog/',
    ...blogIndexQueries.getCategories().map((cat) => cat.path),
  ];
}

/**
 * Returns valid paginated blog paths (`n >= 2`) backed by real published articles.
 * Empty when published articles do not exceed `BLOG_PAGE_SIZE`.
 */
export function getValidBlogPaginationPaths(): string[] {
  const paths: string[] = [];
  const totalPublished = blogIndexQueries.getPublishedSummaries().length;
  const totalHomePages = Math.max(1, Math.ceil(totalPublished / BLOG_PAGE_SIZE));
  for (let p = 2; p <= totalHomePages; p++) {
    paths.push(`/blog/pagina/${p}/`);
  }

  const counts = blogIndexQueries.getPublishedCategoryCounts();
  for (const cat of blogIndexQueries.getCategories()) {
    const catTotal = counts[cat.slug] || 0;
    const catPages = Math.max(1, Math.ceil(catTotal / BLOG_PAGE_SIZE));
    for (let p = 2; p <= catPages; p++) {
      paths.push(`${cat.path}pagina/${p}/`);
    }
  }

  return paths;
}

/**
 * Validates whether a `/blog/...` path should return HTTP 200 in dev/preview.
 * Strictly blocks draft, in_review, archived, unknown articles, invalid categories,
 * out-of-range pagination, redundant `/pagina/1/`, and `/blog/admin/` so they return HTTP 404.
 */
export function isValidBlogRoutePath(rawPath: string): boolean {
  const matched = matchBlogRoute(rawPath);
  if (!matched) return false;

  if (matched.type === 'home') {
    if (matched.path === '/blog/') return true;
    if (matched.pageNumber <= 1) return false;
    const totalPublished = blogIndexQueries.getPublishedSummaries().length;
    const totalPages = Math.max(1, Math.ceil(totalPublished / BLOG_PAGE_SIZE));
    return totalPublished > 0 && matched.pageNumber >= 2 && matched.pageNumber <= totalPages;
  }

  if (matched.type === 'category') {
    if (!isValidBlogCategorySlug(matched.categorySlug)) return false;
    const hasExplicitPage = matched.path.includes('/pagina/');
    if (!hasExplicitPage) return true;
    if (matched.pageNumber <= 1) return false;
    const counts = blogIndexQueries.getPublishedCategoryCounts();
    const categoryTotal = counts[matched.categorySlug] || 0;
    const totalPages = Math.max(1, Math.ceil(categoryTotal / BLOG_PAGE_SIZE));
    return categoryTotal > 0 && matched.pageNumber >= 2 && matched.pageNumber <= totalPages;
  }

  if (matched.type === 'article') {
    return blogIndexQueries.getPublishedSummaryBySlug(matched.articleSlug) !== null;
  }

  return false;
}

/**
 * Loads strictly published initial data for SSR/SSG prerendering of any valid `/blog/...` route.
 * Never returns draft, in_review, or archived articles.
 */
export async function loadBlogRouteInitialData(
  rawPath: string,
  repository: BlogRepository = getBlogRepository()
): Promise<BlogRouteInitialData | undefined> {
  const matched = matchBlogRoute(rawPath);
  if (!matched || matched.type === 'not-found') {
    return undefined;
  }

  if (matched.type === 'home') {
    const [categories, categoryCounts, featuredArticles, allPublishedArticles, paginatedArticles] =
      await Promise.all([
        repository.getCategories(),
        repository.getPublishedCategoryCounts(),
        matched.pageNumber === 1 ? repository.getFeaturedPublishedSummaries(3) : Promise.resolve([]),
        repository.getAllPublishedSummaries(),
        repository.getPublishedSummaries({ page: matched.pageNumber, pageSize: BLOG_PAGE_SIZE }),
      ]);

    return {
      type: 'home',
      data: {
        categories,
        categoryCounts,
        featuredArticles: featuredArticles.filter(isArticlePublished),
        allPublishedArticles: allPublishedArticles.filter(isArticlePublished),
        paginatedArticles: {
          ...paginatedArticles,
          items: paginatedArticles.items.filter(isArticlePublished),
        },
      },
    };
  }

  if (matched.type === 'category') {
    const [category, categories, categoryCounts, allPub, paginatedArticles] = await Promise.all([
      repository.getCategoryBySlug(matched.categorySlug),
      repository.getCategories(),
      repository.getPublishedCategoryCounts(),
      repository.getAllPublishedSummaries(),
      repository.getPublishedSummaries({
        categorySlug: matched.categorySlug,
        page: matched.pageNumber,
        pageSize: BLOG_PAGE_SIZE,
      }),
    ]);

    return {
      type: 'category',
      data: {
        category,
        categories,
        categoryCounts,
        allCategoryPublishedArticles: allPub.filter(
          (a) => isArticlePublished(a) && a.categorySlug === matched.categorySlug
        ),
        paginatedArticles: {
          ...paginatedArticles,
          items: paginatedArticles.items.filter(isArticlePublished),
        },
      },
    };
  }

  const [article, categories, relatedArticles] = await Promise.all([
    repository.getPublishedArticleBySlug(matched.articleSlug),
    repository.getCategories(),
    repository.getRelatedPublishedArticles(matched.articleSlug, 3),
  ]);

  const safeArticle = article && isArticlePublished(article) ? article : null;
  const category = safeArticle
    ? categories.find((c) => c.slug === safeArticle.categorySlug) || null
    : null;

  return {
    type: 'article',
    data: {
      article: safeArticle,
      category,
      categories,
      relatedArticles: safeArticle ? relatedArticles.filter(isArticlePublished) : [],
    },
  };
}
