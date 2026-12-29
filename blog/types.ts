export type BlogArticleStatus = 'draft' | 'in_review' | 'published' | 'archived';

export const BLOG_ARTICLE_STATUSES: readonly BlogArticleStatus[] = [
  'draft',
  'in_review',
  'published',
  'archived',
] as const;

export const BLOG_URL_BASE = '/blog/' as const;
export const BLOG_PAGE_SIZE = 12 as const;

export interface BlogSeoMeta {
  title: string;
  description: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogTitle?: string;
  ogDescription?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  twitterImageAlt?: string;
}

export interface BlogCategory {
  id: string;
  slug: string;
  path: string;
  name: string;
  description: string;
  editorialFocus: string;
  order: number;
  seo: BlogSeoMeta;
}

export interface BlogAuthor {
  id: string;
  name: string;
  role: string;
  url?: string;
}

export interface BlogImageAsset {
  url: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}

export interface BlogInlineTextSegment {
  type: 'text';
  text: string;
}

export interface BlogInlineInternalLinkSegment {
  type: 'link';
  /** Identificador tipado y estable del fragmento enlazado dentro del artículo. */
  id: string;
  /** Texto visible de anclaje (natural y descriptivo). */
  anchorText: string;
  /** Ruta interna relativa normalizada (ej. "/blog/articulo/.../" o "/sistemas-digitales/"). */
  targetPath: string;
  /** Tipo de relación editorial que consume presupuesto (por defecto 'editorial_contextual'). */
  relationType?: 'editorial_contextual' | 'commercial_bridge';
  /** Etiqueta accesible opcional cuando aporta contexto adicional. */
  ariaLabel?: string;
}

export type BlogInlineSegment = BlogInlineTextSegment | BlogInlineInternalLinkSegment;

export type BlogContentBlock =
  | { type: 'paragraph'; text: string; segments?: readonly BlogInlineSegment[] }
  | { type: 'heading'; level: 2 | 3; id?: string; text: string }
  | { type: 'list'; style: 'unordered' | 'ordered'; items: string[] }
  | { type: 'quote'; text: string; attribution?: string }
  | { type: 'callout'; title?: string; text: string }
  | { type: 'image'; asset: BlogImageAsset };

/**
 * Comprueba que una ruta de enlace inline sea estrictamente interna y segura
 * (sin esquemas, sin protocolo-relativo "//", sin caracteres HTML ni espacios de control).
 */
export function isSafeInternalInlineHref(rawPath: string | null | undefined): boolean {
  if (typeof rawPath !== 'string') return false;
  const trimmed = rawPath.trim();
  if (!trimmed) return false;
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return false;
  if (/[\s<>'"\\]/.test(trimmed)) return false;
  if (/^\/[a-z][a-z0-9+.-]*:/i.test(trimmed)) return false;
  return true;
}

/**
 * Devuelve el texto plano legible de un bloque de párrafo, preservando el orden
 * de lectura tanto para bloques antiguos (`text`) como con `segments`.
 */
export function getParagraphPlainText(
  block: Extract<BlogContentBlock, { type: 'paragraph' }>
): string {
  if (Array.isArray(block.segments) && block.segments.length > 0) {
    return block.segments
      .map((seg) => (seg.type === 'text' ? seg.text : seg.anchorText))
      .join('');
  }
  return block.text;
}


export interface BlogArticleSummary {
  id: string;
  slug: string;
  path: string;
  categoryId: string;
  categorySlug: string;
  title: string;
  subtitle?: string;
  excerpt: string;
  author: BlogAuthor;
  status: BlogArticleStatus;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
  reviewedAt?: string | null;
  reviewedBy?: string | null;
  readingTimeMinutes: number;
  tags: string[];
  featured: boolean;
  coverImage?: BlogImageAsset;
  relatedArticleSlugs: string[];
  seo: BlogSeoMeta;
  /**
   * Indicates whether the article originated from an AI-assisted draft.
   * Must never trigger automatic publishing; explicit human approval is required.
   */
  aiAssisted?: boolean;
}

export interface BlogArticle extends BlogArticleSummary {
  content: BlogContentBlock[];
}

export interface BlogArticleQueryOptions {
  categorySlug?: string;
  tag?: string;
  featured?: boolean;
  page?: number;
  pageSize?: number;
}

export interface BlogPaginatedResult<T> {
  items: T[];
  totalItems: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface BlogValidationIssue {
  level: 'error' | 'warning';
  code: string;
  field: string;
  message: string;
  articleId?: string;
}

export interface BlogValidationResult {
  valid: boolean;
  issues: BlogValidationIssue[];
}

/**
 * Storage-agnostic repository contract for FG Perspectiva's editorial blog.
 * Allows swapping the static repository implementation for a database or CMS
 * in future stages without rebuilding blog views, SEO, or sitemap modules.
 */
export interface BlogRepository {
  // Public read operations — MUST return strictly `status === 'published'` articles.
  getCategories(): Promise<BlogCategory[]>;
  getCategoryBySlug(slug: string): Promise<BlogCategory | null>;
  getPublishedSummaries(options?: BlogArticleQueryOptions): Promise<BlogPaginatedResult<BlogArticleSummary>>;
  getAllPublishedSummaries(): Promise<BlogArticleSummary[]>;
  getFeaturedPublishedSummaries(limit?: number): Promise<BlogArticleSummary[]>;
  getPublishedArticleBySlug(slug: string): Promise<BlogArticle | null>;
  getRelatedPublishedArticles(slug: string, limit?: number): Promise<BlogArticleSummary[]>;
  getPublishedCategoryCounts(): Promise<Record<string, number>>;
  getPublishedSlugs(): Promise<string[]>;
  getActiveCategorySlugs(): Promise<string[]>;

  // Internal/editorial inspection operations — NOT for public routes or sitemap.
  getEditorialSummariesByStatus(status?: BlogArticleStatus): Promise<BlogArticleSummary[]>;
  getEditorialArticleBySlug(slug: string): Promise<BlogArticle | null>;
}

/**
 * Canonical rule deciding whether an article is publicly accessible and indexable.
 * Only explicitly published articles with a valid publication timestamp qualify.
 */
export function isArticlePublished(
  article: Pick<BlogArticleSummary, 'status' | 'publishedAt'> | null | undefined
): boolean {
  if (!article) return false;
  if (article.status !== 'published') return false;
  if (!article.publishedAt) return false;
  const timestamp = Date.parse(article.publishedAt);
  return Number.isFinite(timestamp);
}
