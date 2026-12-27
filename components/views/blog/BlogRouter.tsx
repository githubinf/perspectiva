import React from 'react';
import { useRouter } from '../../../router.tsx';
import { matchBlogRoute, type BlogRouteInitialData } from '../../../blog/blogRoutes.ts';
import { BLOG_URL_BASE } from '../../../blog/types.ts';
import { getBlogCategoryBySlugSync } from '../../../blog/categories.ts';
import { BlogBreadcrumbs, BlogEmptyState } from '../../blog/index.ts';
import BlogHomeView from './BlogHomeView.tsx';
import BlogCategoryView from './BlogCategoryView.tsx';
import BlogArticleView from './BlogArticleView.tsx';

function buildBlogPageHref(basePath: string, page: number): string {
  const normalized = basePath.endsWith('/') ? basePath : `${basePath}/`;
  if (page <= 1) return normalized;
  return `${normalized}pagina/${page}/`;
}

export interface BlogRouterProps {
  initialData?: BlogRouteInitialData;
}

/**
 * Isolated sub-router for the five `/blog/...` editorial URL structures:
 * - /blog/
 * - /blog/pagina/[n]/
 * - /blog/categoria/[slug]/
 * - /blog/categoria/[slug]/pagina/[n]/
 * - /blog/articulo/[slug]/
 *
 * Uses the project's native `useRouter()` without replacing or modifying `router.tsx`.
 */
const BlogRouter: React.FC<BlogRouterProps> = ({ initialData }) => {
  const { currentPath, navigate } = useRouter();
  const matched = matchBlogRoute(currentPath);

  const handleSelectCategory = (slug: string | null) => {
    if (!slug) {
      navigate(BLOG_URL_BASE);
      return;
    }
    navigate(`/blog/categoria/${slug}/`);
  };

  if (!matched || matched.type === 'not-found') {
    return (
      <div className="pt-20 md:pt-24 pb-24 bg-white text-[#1b1b1b]">
        <div className="max-w-6xl mx-auto px-6">
          <BlogBreadcrumbs />
          <div className="mt-8">
            <BlogEmptyState
              eyebrow="Contenido no disponible"
              title="Esta página del blog no está disponible"
              description="La dirección solicitada no corresponde a una ruta pública activa del blog de FG Perspectiva."
              actionLabel="Ir al blog"
              actionHref={BLOG_URL_BASE}
            />
          </div>
        </div>
      </div>
    );
  }

  if (matched.type === 'home') {
    return (
      <BlogHomeView
        pageNumber={matched.pageNumber}
        initialData={initialData?.type === 'home' ? initialData.data : undefined}
        onSelectCategory={handleSelectCategory}
        onPageChange={(page) => navigate(buildBlogPageHref(BLOG_URL_BASE, page))}
      />
    );
  }

  if (matched.type === 'category') {
    const category = getBlogCategoryBySlugSync(matched.categorySlug);
    const basePath = category ? category.path : `/blog/categoria/${matched.categorySlug}/`;
    return (
      <BlogCategoryView
        categorySlug={matched.categorySlug}
        pageNumber={matched.pageNumber}
        initialData={initialData?.type === 'category' ? initialData.data : undefined}
        onSelectCategory={handleSelectCategory}
        onPageChange={(page) => navigate(buildBlogPageHref(basePath, page))}
      />
    );
  }

  return (
    <BlogArticleView
      articleSlug={matched.articleSlug}
      initialData={initialData?.type === 'article' ? initialData.data : undefined}
    />
  );
};

export default BlogRouter;
