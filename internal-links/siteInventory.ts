import {
  ALL_BOOKS,
  CANONICAL_URLS,
  FEATURED_BOOKS,
  HTML_SITEMAP_PATH,
  LEGAL_PATHS,
} from '../constants.tsx';
import { getPageMeta } from '../seo.ts';
import { getIndexableSitemapUrls, SITE_BASE_URL } from '../sitemap.ts';
import { BLOG_CATEGORIES } from '../blog/categories.ts';
import { BLOG_ARTICLE_INDEX } from '../blog/articles/index.ts';
import { getBlogPageMeta } from '../blog/blogSeo.ts';
import { isArticlePublished } from '../blog/types.ts';
import {
  BLOG_ARTICLE_SOURCE_FILES,
  PAGE_SOURCE_FILE_OVERRIDES,
  TAXONOMY_SUPPLEMENT,
} from './taxonomySupplement.ts';
import {
  INTERNAL_LINKING_POLICY,
  type ArchitecturalPriority,
  type InternalPageNode,
  type InternalPageStatus,
  type InternalPageType,
  type InventoryValidationIssue,
  type InventoryValidationResult,
  type SiteInventoryResult,
} from './types.ts';

const INVENTORY_AUDIT_DATE = '2026-12-29';

const MAIN_PAGE_IDS: Readonly<Record<string, { id: string; type: InternalPageType; section: string; parentId: string | null; priority: ArchitecturalPriority }>> = {
  '/': {
    id: 'page-home',
    type: 'home',
    section: 'Principal',
    parentId: null,
    priority: 'pillar',
  },
  '/biblioteca/': {
    id: 'page-library',
    type: 'library',
    section: 'Biblioteca y rutas comerciales',
    parentId: 'page-home',
    priority: 'hub',
  },
  '/sistemas-digitales/': {
    id: 'page-systems',
    type: 'systems',
    section: 'Sistemas Digitales',
    parentId: 'page-home',
    priority: 'pillar',
  },
  '/sobre-fg-perspectiva/': {
    id: 'page-about',
    type: 'institutional',
    section: 'Institucional',
    parentId: 'page-home',
    priority: 'utility',
  },
  '/contacto/': {
    id: 'page-contact',
    type: 'institutional',
    section: 'Institucional',
    parentId: 'page-home',
    priority: 'utility',
  },
};

const LEGAL_PAGE_IDS: Readonly<Record<string, string>> = {
  '/aviso-legal/': 'page-legal-notice',
  '/politica-de-privacidad/': 'page-legal-privacy',
  '/politica-de-cookies/': 'page-legal-cookies',
};

/**
 * Normaliza cualquier ruta interna o URL absoluta del propio dominio
 * al formato canónico relativo con barra inicial y final (`/ruta/`).
 */
export function normalizeInventoryPath(rawPath: string): string {
  const trimmed = (rawPath || '').trim();
  if (!trimmed) return '/';

  let pathname = trimmed;
  if (/^https?:\/\//i.test(pathname)) {
    if (pathname.startsWith(SITE_BASE_URL)) {
      pathname = pathname.slice(SITE_BASE_URL.length) || '/';
    } else {
      return pathname;
    }
  }

  pathname = pathname.split('?')[0].split('#')[0] || '/';
  if (!pathname.startsWith('/')) pathname = `/${pathname}`;
  if (pathname !== '/' && !pathname.endsWith('/')) pathname = `${pathname}/`;
  return pathname;
}

function resolveRobotsAndIndexable(meta: { noindex?: boolean; robotsContent?: string }): {
  robotsContent: string;
  indexable: boolean;
} {
  const robotsContent =
    meta.robotsContent || (meta.noindex ? 'noindex, nofollow' : 'index, follow');
  const indexable = !meta.noindex && !/\bnoindex\b/i.test(robotsContent);
  return { robotsContent, indexable };
}

function buildPageTitle(rawTitle: string, h1?: string): string {
  if (h1 && h1.trim()) return h1.trim();
  return rawTitle.split('|')[0].trim();
}

/**
 * Construye el inventario central `Site Inventory` derivando todos los registros
 * directamente de las fuentes vigentes del proyecto:
 * - constants.tsx (CANONICAL_URLS, LEGAL_PATHS, HTML_SITEMAP_PATH, FEATURED_BOOKS, ALL_BOOKS)
 * - seo.ts (getPageMeta)
 * - sitemap.ts (getIndexableSitemapUrls)
 * - blog/categories.ts, blog/articles/index.ts, blog/blogSeo.ts
 *
 * No altera ningún archivo público ni duplica estados manualmente.
 */
export function buildSiteInventory(): SiteInventoryResult {
  const sitemapSet = new Set(getIndexableSitemapUrls());
  const nodes: InternalPageNode[] = [];

  const categoryPathSet = new Set(FEATURED_BOOKS.map((c) => normalizeInventoryPath(c.path)));
  const bookPathSet = new Set(ALL_BOOKS.map((b) => normalizeInventoryPath(b.path)));
  const blogArticleBySlug = new Map(BLOG_ARTICLE_INDEX.map((a) => [a.slug, a]));

  // 1. Páginas principales declaradas en CANONICAL_URLS (excluyendo rutas y libros)
  for (const rawUrl of CANONICAL_URLS) {
    const path = normalizeInventoryPath(rawUrl);
    if (categoryPathSet.has(path) || bookPathSet.has(path)) continue;

    const cfg = MAIN_PAGE_IDS[path];
    if (!cfg) continue;

    const meta = getPageMeta(path);
    const { robotsContent, indexable } = resolveRobotsAndIndexable(meta);
    const supplement = TAXONOMY_SUPPLEMENT[cfg.id];

    nodes.push({
      id: cfg.id,
      path,
      canonicalUrl: meta.canonical || `${SITE_BASE_URL}${path}`,
      title: buildPageTitle(meta.title, meta.h1),
      type: cfg.type,
      section: cfg.section,
      status: 'published',
      indexable,
      robotsContent,
      inSitemap: sitemapSet.has(meta.canonical),
      allowsStructuralLinks: true,
      allowsEditorialRecommendation:
        cfg.type === 'systems' || cfg.type === 'library' || cfg.type === 'institutional',
      editorialCategories: [],
      commercialCategories: [],
      primaryTopic: supplement?.primaryTopic ?? null,
      secondaryTopics: supplement?.secondaryTopics ? [...supplement.secondaryTopics] : [],
      keywords: supplement?.keywords ? [...supplement.keywords] : [],
      architecturalPriority: supplement?.architecturalPriority ?? cfg.priority,
      parentId: cfg.parentId,
      relatedTopicIds: supplement?.relatedTopicIds ? [...supplement.relatedTopicIds] : [],
      sourceFile: PAGE_SOURCE_FILE_OVERRIDES[path] || 'constants.tsx',
      lastAuditDate: INVENTORY_AUDIT_DATE,
      ...(supplement?.notes ? { notes: supplement.notes } : {}),
    });
  }

  // 2. Seis rutas comerciales (categorías de libros en FEATURED_BOOKS)
  for (const category of FEATURED_BOOKS) {
    const path = normalizeInventoryPath(category.path);
    const id = `route-${category.slug}`;
    const meta = getPageMeta(path);
    const { robotsContent, indexable } = resolveRobotsAndIndexable(meta);
    const hasActiveBook =
      Array.isArray(category.books) && category.books.some((b) => b.isAvailable !== false);
    const supplement = TAXONOMY_SUPPLEMENT[id];

    nodes.push({
      id,
      path,
      canonicalUrl: meta.canonical || `${SITE_BASE_URL}${path}`,
      title: category.category,
      type: 'commercial_hub',
      section: 'Biblioteca y rutas comerciales',
      status: hasActiveBook ? 'published' : 'archived',
      indexable,
      robotsContent,
      inSitemap: sitemapSet.has(meta.canonical),
      allowsStructuralLinks: true,
      allowsEditorialRecommendation: hasActiveBook,
      editorialCategories: [],
      commercialCategories: [category.slug],
      primaryTopic: supplement?.primaryTopic ?? category.category,
      secondaryTopics: supplement?.secondaryTopics ? [...supplement.secondaryTopics] : [],
      keywords: supplement?.keywords ? [...supplement.keywords] : [],
      architecturalPriority: supplement?.architecturalPriority ?? 'hub',
      parentId: 'page-library',
      relatedTopicIds: supplement?.relatedTopicIds ? [...supplement.relatedTopicIds] : [],
      sourceFile: PAGE_SOURCE_FILE_OVERRIDES[path] || 'constants.tsx',
      lastAuditDate: INVENTORY_AUDIT_DATE,
      ...(supplement?.notes ? { notes: supplement.notes } : {}),
    });
  }

  // 3. Veintitrés fichas individuales de libros (ALL_BOOKS)
  for (const book of ALL_BOOKS) {
    const path = normalizeInventoryPath(book.path);
    const id = `book-${book.slug}`;
    const meta = getPageMeta(path);
    const { robotsContent, indexable } = resolveRobotsAndIndexable(meta);
    const parentCategory = FEATURED_BOOKS.find((c) =>
      c.books.some((cb) => normalizeInventoryPath(cb.path) === path)
    );
    const isAvailable = book.isAvailable !== false;
    const supplement = TAXONOMY_SUPPLEMENT[id];

    nodes.push({
      id,
      path,
      canonicalUrl: meta.canonical || `${SITE_BASE_URL}${path}`,
      title: book.title,
      type: 'book',
      section: 'Biblioteca y rutas comerciales',
      status: isAvailable ? 'published' : 'archived',
      indexable,
      robotsContent,
      inSitemap: sitemapSet.has(meta.canonical),
      allowsStructuralLinks: isAvailable,
      allowsEditorialRecommendation: isAvailable,
      editorialCategories: [],
      commercialCategories: parentCategory ? [parentCategory.slug] : [],
      primaryTopic: supplement?.primaryTopic ?? book.title,
      secondaryTopics: supplement?.secondaryTopics ? [...supplement.secondaryTopics] : [],
      keywords: supplement?.keywords ? [...supplement.keywords] : [],
      architecturalPriority: supplement?.architecturalPriority ?? 'commercial',
      parentId: parentCategory ? `route-${parentCategory.slug}` : 'page-library',
      relatedTopicIds: supplement?.relatedTopicIds ? [...supplement.relatedTopicIds] : [],
      sourceFile: PAGE_SOURCE_FILE_OVERRIDES[path] || 'constants.tsx',
      lastAuditDate: INVENTORY_AUDIT_DATE,
      ...(supplement?.notes ? { notes: supplement.notes } : {}),
    });
  }

  // 4. Páginas legales (noindex, follow; fuera de sitemap.xml)
  for (const rawPath of LEGAL_PATHS) {
    const path = normalizeInventoryPath(rawPath);
    const id = LEGAL_PAGE_IDS[path] || `page-legal-${path.replace(/\//g, '')}`;
    const meta = getPageMeta(path);
    const { robotsContent, indexable } = resolveRobotsAndIndexable(meta);

    nodes.push({
      id,
      path,
      canonicalUrl: meta.canonical || `${SITE_BASE_URL}${path}`,
      title: buildPageTitle(meta.title, meta.h1),
      type: 'legal',
      section: 'Legal',
      status: 'published',
      indexable,
      robotsContent,
      inSitemap: sitemapSet.has(meta.canonical),
      allowsStructuralLinks: true,
      allowsEditorialRecommendation: false,
      editorialCategories: [],
      commercialCategories: [],
      primaryTopic: null,
      secondaryTopics: [],
      keywords: [],
      architecturalPriority: 'utility',
      parentId: 'page-home',
      relatedTopicIds: [],
      sourceFile: PAGE_SOURCE_FILE_OVERRIDES[path] || 'constants.tsx',
      lastAuditDate: INVENTORY_AUDIT_DATE,
    });
  }

  // 5. Página de utilidad: Mapa del sitio HTML (/mapa-del-sitio/)
  {
    const path = normalizeInventoryPath(HTML_SITEMAP_PATH);
    const id = 'page-html-sitemap';
    const meta = getPageMeta(path);
    const { robotsContent, indexable } = resolveRobotsAndIndexable(meta);
    const supplement = TAXONOMY_SUPPLEMENT[id];

    nodes.push({
      id,
      path,
      canonicalUrl: meta.canonical || `${SITE_BASE_URL}${path}`,
      title: buildPageTitle(meta.title, meta.h1),
      type: 'utility',
      section: 'Utilidad',
      status: 'published',
      indexable,
      robotsContent,
      inSitemap: sitemapSet.has(meta.canonical),
      // Política confirmada: /mapa-del-sitio/ es destino estructural válido
      // con independencia de su estado de indexabilidad.
      allowsStructuralLinks: true,
      allowsEditorialRecommendation: false,
      editorialCategories: [],
      commercialCategories: [],
      primaryTopic: supplement?.primaryTopic ?? null,
      secondaryTopics: supplement?.secondaryTopics ? [...supplement.secondaryTopics] : [],
      keywords: [],
      architecturalPriority: supplement?.architecturalPriority ?? 'utility',
      parentId: 'page-home',
      relatedTopicIds: [],
      sourceFile: PAGE_SOURCE_FILE_OVERRIDES[path] || 'htmlSitemap.ts',
      lastAuditDate: INVENTORY_AUDIT_DATE,
      ...(supplement?.notes ? { notes: supplement.notes } : {}),
    });
  }

  // 6. Portada del blog (/blog/)
  {
    const path = '/blog/';
    const id = 'page-blog-home';
    const meta = getBlogPageMeta(path);
    const { robotsContent, indexable } = meta
      ? resolveRobotsAndIndexable(meta)
      : { robotsContent: 'noindex, follow', indexable: false };
    const supplement = TAXONOMY_SUPPLEMENT[id];

    nodes.push({
      id,
      path,
      canonicalUrl: meta?.canonical || `${SITE_BASE_URL}${path}`,
      title: meta ? buildPageTitle(meta.title, meta.h1) : 'Blog de FG Perspectiva',
      type: 'blog_hub',
      section: 'Blog editorial',
      status: 'published',
      indexable,
      robotsContent,
      inSitemap: Boolean(meta && sitemapSet.has(meta.canonical)),
      allowsStructuralLinks: true,
      allowsEditorialRecommendation: true,
      editorialCategories: [],
      commercialCategories: [],
      primaryTopic: supplement?.primaryTopic ?? null,
      secondaryTopics: supplement?.secondaryTopics ? [...supplement.secondaryTopics] : [],
      keywords: [],
      architecturalPriority: supplement?.architecturalPriority ?? 'hub',
      parentId: 'page-home',
      relatedTopicIds: [],
      sourceFile: PAGE_SOURCE_FILE_OVERRIDES[path] || 'components/views/blog/BlogHomeView.tsx',
      lastAuditDate: INVENTORY_AUDIT_DATE,
    });
  }

  // 7. Seis categorías editoriales del blog (independientes de las rutas comerciales)
  const publishedCountByCategory: Record<string, number> = {};
  for (const article of BLOG_ARTICLE_INDEX) {
    if (isArticlePublished(article)) {
      publishedCountByCategory[article.categorySlug] =
        (publishedCountByCategory[article.categorySlug] || 0) + 1;
    }
  }

  for (const category of BLOG_CATEGORIES) {
    const path = normalizeInventoryPath(category.path);
    const meta = getBlogPageMeta(path);
    const { robotsContent, indexable } = meta
      ? resolveRobotsAndIndexable(meta)
      : { robotsContent: 'noindex, follow', indexable: false };
    const publishedCount = publishedCountByCategory[category.slug] || 0;
    const isEmpty = publishedCount === 0;

    nodes.push({
      id: category.id,
      path,
      canonicalUrl: meta?.canonical || `${SITE_BASE_URL}${path}`,
      title: category.name,
      type: 'blog_category',
      section: 'Blog editorial',
      status: 'published',
      indexable,
      robotsContent,
      inSitemap: Boolean(meta && sitemapSet.has(meta.canonical)),
      // Política confirmada: categorías vacías valen para navegación estructural,
      // pero NUNCA como recomendación editorial contextual ni relacionados.
      allowsStructuralLinks: true,
      allowsEditorialRecommendation: !isEmpty,
      editorialCategories: [category.slug],
      commercialCategories: [],
      primaryTopic: category.name,
      secondaryTopics: [],
      keywords: [],
      architecturalPriority: 'hub',
      parentId: 'page-blog-home',
      relatedTopicIds: [],
      sourceFile: 'blog/categories.ts',
      lastAuditDate: INVENTORY_AUDIT_DATE,
      ...(isEmpty
        ? {
            notes:
              'Categoría publicada sin artículos publicados (noindex, follow). Válida solo para navegación estructural.',
          }
        : {}),
    });
  }

  // 8. Todos los artículos registrados del blog (publicados + borradores piloto)
  for (const article of BLOG_ARTICLE_INDEX) {
    const path = normalizeInventoryPath(article.path);
    const published = isArticlePublished(article);
    const meta = getBlogPageMeta(path);
    const { robotsContent, indexable } = published && meta
      ? resolveRobotsAndIndexable(meta)
      : { robotsContent: 'noindex, nofollow', indexable: false };
    const supplement = TAXONOMY_SUPPLEMENT[article.id];

    const relatedTopicIds = article.relatedArticleSlugs
      .map((slug) => blogArticleBySlug.get(slug)?.id)
      .filter((relId): relId is string => Boolean(relId));

    const mappedStatus: InternalPageStatus =
      article.status === 'published' && !published ? 'draft' : article.status;

    nodes.push({
      id: article.id,
      path,
      canonicalUrl: published ? `${SITE_BASE_URL}${path}` : null,
      title: article.title,
      type: 'blog_article',
      section: 'Blog editorial',
      status: mappedStatus,
      indexable,
      robotsContent,
      inSitemap: published && Boolean(meta && sitemapSet.has(meta.canonical)),
      allowsStructuralLinks: published,
      allowsEditorialRecommendation: published,
      editorialCategories: [article.categorySlug],
      commercialCategories: [],
      primaryTopic: supplement?.primaryTopic ?? article.title,
      secondaryTopics: supplement?.secondaryTopics ? [...supplement.secondaryTopics] : [],
      keywords: [...article.tags],
      architecturalPriority: supplement?.architecturalPriority ?? 'supporting',
      parentId: article.categoryId,
      relatedTopicIds,
      sourceFile: BLOG_ARTICLE_SOURCE_FILES[article.id] || 'blog/articles/index.ts',
      lastAuditDate: INVENTORY_AUDIT_DATE,
      ...(published &&
      article.author.url &&
      /^https?:\/\//i.test(article.author.url)
        ? {
            notes:
              'author.url actual usa URL absoluta en el archivo del artículo; la política confirmada exige ruta relativa (/sobre-fg-perspectiva/) en futuras actualizaciones (no modificado aún).',
          }
        : !published
          ? {
              notes: 'Artículo en borrador técnico piloto; no público ni seleccionable como destino.',
            }
          : {}),
    });
  }

  // 9. Rutas especiales (/404/ y /blog/admin/)
  {
    const notFoundMeta = getPageMeta('/404/');
    const { robotsContent, indexable } = resolveRobotsAndIndexable(notFoundMeta);
    nodes.push({
      id: 'page-special-404',
      path: '/404/',
      canonicalUrl: null,
      title: buildPageTitle(notFoundMeta.title, notFoundMeta.h1),
      type: 'special',
      section: 'Especial',
      status: 'special',
      indexable,
      robotsContent,
      inSitemap: false,
      allowsStructuralLinks: false,
      allowsEditorialRecommendation: false,
      editorialCategories: [],
      commercialCategories: [],
      primaryTopic: null,
      secondaryTopics: [],
      keywords: [],
      architecturalPriority: 'utility',
      parentId: null,
      relatedTopicIds: [],
      sourceFile: PAGE_SOURCE_FILE_OVERRIDES['/404/'] || 'components/views/NotFoundView.tsx',
      lastAuditDate: INVENTORY_AUDIT_DATE,
    });

    const adminMeta = getBlogPageMeta('/blog/admin/');
    const adminRobots = adminMeta
      ? resolveRobotsAndIndexable(adminMeta)
      : { robotsContent: 'noindex, nofollow', indexable: false };
    nodes.push({
      id: 'page-special-blog-admin',
      path: '/blog/admin/',
      canonicalUrl: null,
      title: 'Gestión editorial (reservada)',
      type: 'special',
      section: 'Blog editorial',
      status: 'special',
      indexable: adminRobots.indexable,
      robotsContent: adminRobots.robotsContent,
      inSitemap: false,
      allowsStructuralLinks: false,
      allowsEditorialRecommendation: false,
      editorialCategories: [],
      commercialCategories: [],
      primaryTopic: null,
      secondaryTopics: [],
      keywords: [],
      architecturalPriority: 'utility',
      parentId: 'page-blog-home',
      relatedTopicIds: [],
      sourceFile: PAGE_SOURCE_FILE_OVERRIDES['/blog/admin/'] || 'blog/blogSeo.ts',
      lastAuditDate: INVENTORY_AUDIT_DATE,
      notes: 'Ruta reservada sin interfaz implementada; devuelve HTTP 404.',
    });
  }

  const byId: Record<string, InternalPageNode> = {};
  const byPath: Record<string, InternalPageNode> = {};
  for (const node of nodes) {
    if (!(node.id in byId)) byId[node.id] = node;
    if (!(node.path in byPath)) byPath[node.path] = node;
  }

  return {
    generatedAt: INVENTORY_AUDIT_DATE,
    siteBaseUrl: SITE_BASE_URL,
    policy: INTERNAL_LINKING_POLICY,
    nodes,
    byId,
    byPath,
  };
}

export function getInventoryNodeById(
  inventory: SiteInventoryResult,
  id: string
): InternalPageNode | null {
  return inventory.byId[id] ?? null;
}

export function getInventoryNodeByPath(
  inventory: SiteInventoryResult,
  rawPath: string
): InternalPageNode | null {
  return inventory.byPath[normalizeInventoryPath(rawPath)] ?? null;
}

/**
 * Valida la integridad interna del inventario (sin ejecutar reglas de enlazado de Etapa 3C).
 */
export function validateSiteInventory(
  inventory: SiteInventoryResult = buildSiteInventory()
): InventoryValidationResult {
  const issues: InventoryValidationIssue[] = [];
  const seenIds = new Set<string>();
  const seenPaths = new Set<string>();

  const byType: Record<InternalPageType, number> = {
    home: 0,
    library: 0,
    commercial_hub: 0,
    book: 0,
    systems: 0,
    blog_hub: 0,
    blog_category: 0,
    blog_article: 0,
    institutional: 0,
    legal: 0,
    utility: 0,
    special: 0,
  };

  const byStatus: Record<InternalPageStatus, number> = {
    published: 0,
    draft: 0,
    in_review: 0,
    archived: 0,
    special: 0,
  };

  let indexableCount = 0;
  let inSitemapCount = 0;
  let allowsEditorialRecommendationCount = 0;

  for (const node of inventory.nodes) {
    byType[node.type] += 1;
    byStatus[node.status] += 1;
    if (node.indexable) indexableCount += 1;
    if (node.inSitemap) inSitemapCount += 1;
    if (node.allowsEditorialRecommendation) allowsEditorialRecommendationCount += 1;

    if (seenIds.has(node.id)) {
      issues.push({
        level: 'error',
        code: 'DUPLICATE_NODE_ID',
        message: `ID duplicado en el inventario: "${node.id}".`,
        nodeId: node.id,
        path: node.path,
      });
    }
    seenIds.add(node.id);

    const normalized = normalizeInventoryPath(node.path);
    if (node.path !== normalized) {
      issues.push({
        level: 'error',
        code: 'UNNORMALIZED_PATH',
        message: `Ruta no normalizada: "${node.path}" (esperada "${normalized}").`,
        nodeId: node.id,
        path: node.path,
      });
    }

    if (seenPaths.has(node.path)) {
      issues.push({
        level: 'error',
        code: 'DUPLICATE_NODE_PATH',
        message: `Ruta duplicada en el inventario: "${node.path}".`,
        nodeId: node.id,
        path: node.path,
      });
    }
    seenPaths.add(node.path);

    if (node.status !== 'published' && node.inSitemap) {
      issues.push({
        level: 'error',
        code: 'UNPUBLISHED_IN_SITEMAP',
        message: `Nodo no publicado incluido en sitemap: "${node.path}".`,
        nodeId: node.id,
        path: node.path,
      });
    }

    if (node.status !== 'published' && node.allowsEditorialRecommendation) {
      issues.push({
        level: 'error',
        code: 'UNPUBLISHED_EDITORIAL_TARGET',
        message: `Nodo no publicado marcado como destino editorial válido: "${node.path}".`,
        nodeId: node.id,
        path: node.path,
      });
    }

    if (node.type === 'blog_category' && !node.indexable && node.allowsEditorialRecommendation) {
      issues.push({
        level: 'error',
        code: 'EMPTY_CATEGORY_EDITORIAL_TARGET',
        message: `Categoría editorial vacía no debe poder recomendarse editorialmente: "${node.path}".`,
        nodeId: node.id,
        path: node.path,
      });
    }

    if (node.parentId && !inventory.byId[node.parentId]) {
      issues.push({
        level: 'error',
        code: 'MISSING_PARENT_ID',
        message: `parentId inexistente "${node.parentId}" en nodo "${node.id}".`,
        nodeId: node.id,
        path: node.path,
      });
    }

    for (const relId of node.relatedTopicIds) {
      if (!inventory.byId[relId]) {
        issues.push({
          level: 'warning',
          code: 'MISSING_RELATED_TOPIC_ID',
          message: `relatedTopicId inexistente "${relId}" en nodo "${node.id}".`,
          nodeId: node.id,
          path: node.path,
        });
      }
    }

    if (node.type === 'utility' && node.path === '/mapa-del-sitio/' && node.indexable && !node.inSitemap) {
      issues.push({
        level: 'observation',
        code: 'SITEMAP_INDEXABLE_DIVERGENCE',
        message:
          '/mapa-del-sitio/ tiene robots "index, follow" en seo.ts pero está excluida de sitemap.xml (válida como destino estructural según política confirmada).',
        nodeId: node.id,
        path: node.path,
      });
    }
  }

  return {
    valid: issues.every((i) => i.level !== 'error'),
    issues,
    stats: {
      totalNodes: inventory.nodes.length,
      byType,
      byStatus,
      indexableCount,
      inSitemapCount,
      allowsEditorialRecommendationCount,
    },
  };
}
