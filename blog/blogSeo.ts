import type { PageMeta } from '../seo.ts';
import { BLOG_PAGE_SIZE, isArticlePublished, type BlogArticleSummary, type BlogCategory } from './types.ts';
import { blogIndexQueries } from './blogRepository.ts';

const BLOG_BASE_URL = 'https://fgperspectiva.vercel.app';
const BLOG_DEFAULT_IMAGE =
  'https://ik.imagekit.io/ywyqvhnoc/fg-perspectiva/fg_perspectiva_%20ideas_que_florecen.png';
const BLOG_LOGO_URL =
  'https://ik.imagekit.io/ywyqvhnoc/fg-perspectiva/icono1-fgperspectiva.png';

const BLOG_PUBLISHER_SCHEMA = {
  '@type': 'Organization',
  name: 'FG Perspectiva',
  url: `${BLOG_BASE_URL}/`,
  logo: {
    '@type': 'ImageObject',
    url: BLOG_LOGO_URL,
  },
};

function normalizeBlogPath(rawPath: string): string {
  let path = rawPath.split('?')[0].split('#')[0].trim();
  if (!path.startsWith('/')) path = `/${path}`;
  if (!path.endsWith('/')) path = `${path}/`;
  return path;
}

function buildNotFoundBlogMeta(path: string): PageMeta {
  return {
    path,
    title: 'Contenido editorial no disponible | FG Perspectiva',
    description: 'El recurso solicitado del blog de FG Perspectiva no está disponible.',
    canonical: `${BLOG_BASE_URL}${path}`,
    ogImage: BLOG_DEFAULT_IMAGE,
    ogType: 'website',
    h1: 'Contenido no disponible',
    noindex: true,
    robotsContent: 'noindex, nofollow',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: 'Contenido editorial no disponible',
      url: `${BLOG_BASE_URL}${path}`,
    },
  };
}

export interface BlogSeoSource {
  getCategories: () => BlogCategory[];
  getCategoryBySlug: (slug: string) => BlogCategory | null;
  getPublishedSummaries: () => BlogArticleSummary[];
  getPublishedSummaryBySlug: (slug: string) => BlogArticleSummary | null;
  getPublishedCategoryCounts: () => Record<string, number>;
}

function buildArticleSchema(article: BlogArticleSummary, category: BlogCategory | null) {
  const articleUrl = `${BLOG_BASE_URL}${article.path}`;
  const rawImageUrl = article.seo.ogImage || article.coverImage?.url || '';
  const articleImageUrl = rawImageUrl.startsWith('/')
    ? `${BLOG_BASE_URL}${rawImageUrl}`
    : rawImageUrl;
  const hasRealModification =
    Boolean(article.updatedAt) &&
    article.updatedAt !== article.publishedAt &&
    Number.isFinite(Date.parse(article.updatedAt));

  const rawAuthorUrl = article.author?.url?.trim() || '';
  const absoluteAuthorUrl = rawAuthorUrl
    ? /^https?:\/\//i.test(rawAuthorUrl)
      ? rawAuthorUrl
      : `${BLOG_BASE_URL}${normalizeBlogPath(rawAuthorUrl)}`
    : '';

  const blogPosting: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.seo.description || article.excerpt,
    ...(articleImageUrl ? { image: articleImageUrl } : {}),
    url: articleUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': articleUrl,
    },
    inLanguage: 'es',
    datePublished: article.publishedAt,
    ...(hasRealModification ? { dateModified: article.updatedAt } : {}),
    ...(article.author?.name
      ? {
          author: {
            '@type': 'Person',
            name: article.author.name,
            ...(absoluteAuthorUrl ? { url: absoluteAuthorUrl } : {}),
          },
        }
      : {}),
    publisher: BLOG_PUBLISHER_SCHEMA,
    ...(category ? { articleSection: category.name } : {}),
    ...(article.tags.length > 0 ? { keywords: article.tags.join(', ') } : {}),
  };

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${BLOG_BASE_URL}/` },
    { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BLOG_BASE_URL}/blog/` },
  ];

  if (category) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: category.name,
      item: `${BLOG_BASE_URL}${category.path}`,
    });
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 4,
      name: article.title,
      item: articleUrl,
    });
  } else {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: article.title,
      item: articleUrl,
    });
  }

  return [
    blogPosting,
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    },
  ];
}

/**
 * Resolves SEO metadata and JSON-LD exclusively for `/blog/...` paths.
 * Returns `null` for paths outside `/blog/` so host routes remain untouched.
 *
 * Security & SEO rule: Draft, in-review, and archived articles NEVER expose
 * their title, description, or schema in public metadata; they return `noindex, nofollow`.
 */
export function getBlogPageMeta(
  rawPath: string,
  source: BlogSeoSource = blogIndexQueries
): PageMeta | null {
  const path = normalizeBlogPath(rawPath);
  if (path !== '/blog/' && !path.startsWith('/blog/')) {
    return null;
  }

  // 1. Future editorial administration route (never indexable)
  if (path === '/blog/admin/' || path.startsWith('/blog/admin/')) {
    return {
      path,
      title: 'Gestión editorial | FG Perspectiva',
      description: 'Área interna reservada para futura gestión editorial del blog de FG Perspectiva.',
      canonical: `${BLOG_BASE_URL}/blog/admin/`,
      ogImage: BLOG_DEFAULT_IMAGE,
      ogType: 'website',
      h1: 'Gestión editorial',
      noindex: true,
      robotsContent: 'noindex, nofollow',
      schema: {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: 'Gestión editorial',
        url: `${BLOG_BASE_URL}/blog/admin/`,
      },
    };
  }

  const publishedSummaries = source.getPublishedSummaries().filter(isArticlePublished);
  const hasPublishedArticles = publishedSummaries.length > 0;

  // 2. Blog Home: /blog/
  if (path === '/blog/') {
    const title = 'Blog FG Perspectiva | Artículos de estrategia, contenidos, marketing e IA';
    const description =
      'Espacio editorial de FG Perspectiva con artículos sobre estrategia y arquitectura digital, blogging, SEO, marketing, monetización, inteligencia artificial y emprendimiento.';
    const url = `${BLOG_BASE_URL}/blog/`;

    return {
      path: '/blog/',
      title,
      description,
      canonical: url,
      ogImage: BLOG_DEFAULT_IMAGE,
      ogImageAlt: 'Blog de FG Perspectiva',
      ogTitle: title,
      ogDescription: description,
      twitterTitle: title,
      twitterDescription: description,
      twitterImage: BLOG_DEFAULT_IMAGE,
      twitterImageAlt: 'Blog de FG Perspectiva',
      ogType: 'website',
      ogLocale: 'es_ES',
      h1: 'Blog de FG Perspectiva',
      noindex: !hasPublishedArticles,
      robotsContent: hasPublishedArticles ? 'index, follow' : 'noindex, follow',
      schema: [
        {
          '@context': 'https://schema.org',
          '@type': 'Blog',
          name: 'Blog FG Perspectiva',
          description,
          url,
          inLanguage: 'es',
          publisher: BLOG_PUBLISHER_SCHEMA,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${BLOG_BASE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: url },
          ],
        },
      ],
    };
  }

  // 3. Blog Home pagination: /blog/pagina/[n]/
  const homePageMatch = path.match(/^\/blog\/pagina\/([1-9]\d*)\/$/);
  if (homePageMatch) {
    const pageNumber = Number(homePageMatch[1]);
    const totalPages = Math.max(1, Math.ceil(publishedSummaries.length / BLOG_PAGE_SIZE));
    if (pageNumber === 1 || pageNumber > totalPages || !hasPublishedArticles) {
      return buildNotFoundBlogMeta(path);
    }

    const url = `${BLOG_BASE_URL}${path}`;
    return {
      path,
      title: `Blog FG Perspectiva — Página ${pageNumber} | FG Perspectiva`,
      description: `Archivo editorial del blog de FG Perspectiva (página ${pageNumber} de ${totalPages}).`,
      canonical: url,
      ogImage: BLOG_DEFAULT_IMAGE,
      ogType: 'website',
      ogLocale: 'es_ES',
      h1: `Blog FG Perspectiva — Página ${pageNumber}`,
      noindex: true,
      robotsContent: 'noindex, follow',
      schema: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: `Blog FG Perspectiva — Página ${pageNumber}`,
          url,
          inLanguage: 'es',
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${BLOG_BASE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BLOG_BASE_URL}/blog/` },
            { '@type': 'ListItem', position: 3, name: `Página ${pageNumber}`, item: url },
          ],
        },
      ],
    };
  }

  // 4. Category page & category pagination: /blog/categoria/[slug]/ & /blog/categoria/[slug]/pagina/[n]/
  const categoryMatch = path.match(/^\/blog\/categoria\/([a-z0-9-]+)(?:\/pagina\/([1-9]\d*))?\/$/);
  if (categoryMatch) {
    const categorySlug = categoryMatch[1];
    const pageNumber = categoryMatch[2] ? Number(categoryMatch[2]) : 1;
    const category = source.getCategoryBySlug(categorySlug);

    if (!category) {
      return buildNotFoundBlogMeta(path);
    }

    const categoryCounts = source.getPublishedCategoryCounts();
    const categoryArticleCount = categoryCounts[category.slug] || 0;
    const totalPages = Math.max(1, Math.ceil(categoryArticleCount / BLOG_PAGE_SIZE));

    if (categoryMatch[2] && (pageNumber === 1 || pageNumber > totalPages)) {
      return buildNotFoundBlogMeta(path);
    }

    const isFirstPage = pageNumber === 1;
    const indexable = isFirstPage && categoryArticleCount > 0;
    const url = `${BLOG_BASE_URL}${path}`;
    const resolvedTitle = isFirstPage
      ? category.seo.title
      : `${category.name} — Página ${pageNumber} | Blog FG Perspectiva`;
    const resolvedDescription = isFirstPage
      ? category.seo.description
      : `${category.description} (página ${pageNumber} de ${totalPages}).`;
    const resolvedImage = category.seo.ogImage || BLOG_DEFAULT_IMAGE;
    const resolvedImageAlt = category.seo.ogImageAlt || category.name;

    return {
      path,
      title: resolvedTitle,
      description: resolvedDescription,
      canonical: url,
      ogImage: resolvedImage,
      ogImageAlt: resolvedImageAlt,
      ogTitle: resolvedTitle,
      ogDescription: resolvedDescription,
      twitterTitle: resolvedTitle,
      twitterDescription: resolvedDescription,
      twitterImage: resolvedImage,
      twitterImageAlt: resolvedImageAlt,
      ogType: 'website',
      ogLocale: 'es_ES',
      h1: isFirstPage ? category.name : `${category.name} — Página ${pageNumber}`,
      noindex: !indexable,
      robotsContent: indexable ? 'index, follow' : 'noindex, follow',
      schema: [
        {
          '@context': 'https://schema.org',
          '@type': 'CollectionPage',
          name: isFirstPage ? category.name : `${category.name} — Página ${pageNumber}`,
          description: resolvedDescription,
          url,
          inLanguage: 'es',
          isPartOf: {
            '@type': 'Blog',
            name: 'Blog FG Perspectiva',
            url: `${BLOG_BASE_URL}/blog/`,
          },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Inicio', item: `${BLOG_BASE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Blog', item: `${BLOG_BASE_URL}/blog/` },
            {
              '@type': 'ListItem',
              position: 3,
              name: category.name,
              item: `${BLOG_BASE_URL}${category.path}`,
            },
            ...(isFirstPage
              ? []
              : [{ '@type': 'ListItem', position: 4, name: `Página ${pageNumber}`, item: url }]),
          ],
        },
      ],
    };
  }

  // 5. Article page: /blog/articulo/[slug]/
  const articleMatch = path.match(/^\/blog\/articulo\/([a-z0-9-]+)\/$/);
  if (articleMatch) {
    const slug = articleMatch[1];
    const publishedArticle = source.getPublishedSummaryBySlug(slug);

    // Strictly hide drafts, in_review, archived, and unknown slugs from SEO output.
    if (!publishedArticle || !isArticlePublished(publishedArticle)) {
      return buildNotFoundBlogMeta(path);
    }

    const category = source.getCategoryBySlug(publishedArticle.categorySlug);
    const url = `${BLOG_BASE_URL}${publishedArticle.path}`;

    return {
      path: publishedArticle.path,
      title: publishedArticle.seo.title,
      description: publishedArticle.seo.description,
      canonical: url,
      ogImage:
        publishedArticle.seo.ogImage ||
        publishedArticle.coverImage?.url ||
        BLOG_DEFAULT_IMAGE,
      ogImageAlt:
        publishedArticle.seo.ogImageAlt ||
        publishedArticle.coverImage?.alt ||
        publishedArticle.title,
      ogTitle: publishedArticle.seo.ogTitle || publishedArticle.seo.title,
      ogDescription:
        publishedArticle.seo.ogDescription || publishedArticle.seo.description,
      ogLocale: 'es_ES',
      twitterTitle: publishedArticle.seo.twitterTitle || publishedArticle.seo.title,
      twitterDescription:
        publishedArticle.seo.twitterDescription || publishedArticle.seo.description,
      twitterImage:
        publishedArticle.seo.twitterImage ||
        publishedArticle.seo.ogImage ||
        publishedArticle.coverImage?.url ||
        BLOG_DEFAULT_IMAGE,
      twitterImageAlt:
        publishedArticle.seo.twitterImageAlt ||
        publishedArticle.seo.ogImageAlt ||
        publishedArticle.coverImage?.alt ||
        publishedArticle.title,
      ogType: 'article',
      h1: publishedArticle.title,
      noindex: false,
      robotsContent: 'index, follow',
      schema: buildArticleSchema(publishedArticle, category),
    };
  }

  // 6. Unknown path under /blog/
  return buildNotFoundBlogMeta(path);
}
