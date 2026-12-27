import React, { useEffect, useMemo, useState } from 'react';
import { getBlogRepository } from '../../../blog/blogRepository.ts';
import {
  BLOG_PAGE_SIZE,
  BLOG_URL_BASE,
  isArticlePublished,
  type BlogArticleSummary,
  type BlogCategory,
  type BlogPaginatedResult,
  type BlogRepository,
} from '../../../blog/types.ts';
import {
  BlogArticleList,
  BlogBreadcrumbs,
  BlogCategoryDirectory,
  BlogCategoryNav,
  BlogFeaturedSection,
  BlogPagination,
  BlogSearch,
} from '../../blog/index.ts';

export interface BlogHomeInitialData {
  categories: BlogCategory[];
  categoryCounts: Record<string, number>;
  featuredArticles: BlogArticleSummary[];
  allPublishedArticles: BlogArticleSummary[];
  paginatedArticles: BlogPaginatedResult<BlogArticleSummary>;
}

interface BlogHomeViewProps {
  pageNumber?: number;
  pageSize?: number;
  repository?: BlogRepository;
  initialData?: BlogHomeInitialData;
  onSelectCategory?: (slug: string | null) => void;
  onPageChange?: (page: number) => void;
}

const BlogHomeView: React.FC<BlogHomeViewProps> = ({
  pageNumber = 1,
  pageSize = BLOG_PAGE_SIZE,
  repository,
  initialData,
  onSelectCategory,
  onPageChange,
}) => {
  const activeRepo = repository || getBlogRepository();
  const [categories, setCategories] = useState<BlogCategory[]>(
    initialData?.categories || []
  );
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>(
    initialData?.categoryCounts || {}
  );
  const [featuredArticles, setFeaturedArticles] = useState<BlogArticleSummary[]>(
    () => (initialData?.featuredArticles || []).filter(isArticlePublished)
  );
  const [allPublished, setAllPublished] = useState<BlogArticleSummary[]>(
    () => (initialData?.allPublishedArticles || []).filter(isArticlePublished)
  );
  const [paginated, setPaginated] = useState<BlogPaginatedResult<BlogArticleSummary>>(() =>
    initialData?.paginatedArticles
      ? {
          ...initialData.paginatedArticles,
          items: initialData.paginatedArticles.items.filter(isArticlePublished),
        }
      : {
          items: [],
          totalItems: 0,
          page: pageNumber,
          pageSize,
          totalPages: 1,
          hasPreviousPage: false,
          hasNextPage: false,
        }
  );
  const [isLoading, setIsLoading] = useState<boolean>(!initialData);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    if (initialData) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setHasError(false);

    Promise.all([
      activeRepo.getCategories(),
      activeRepo.getPublishedCategoryCounts(),
      pageNumber === 1 ? activeRepo.getFeaturedPublishedSummaries(3) : Promise.resolve([]),
      activeRepo.getAllPublishedSummaries(),
      activeRepo.getPublishedSummaries({ page: pageNumber, pageSize }),
    ])
      .then(([cats, counts, featured, allPub, paged]) => {
        if (cancelled) return;
        setCategories(cats);
        setCategoryCounts(counts);
        setFeaturedArticles(featured.filter(isArticlePublished));
        setAllPublished(allPub.filter(isArticlePublished));
        setPaginated({
          ...paged,
          items: paged.items.filter(isArticlePublished),
        });
        setIsLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setHasError(true);
        setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeRepo, initialData, pageNumber, pageSize]);

  const categoryMap = useMemo<Record<string, string>>(
    () => Object.fromEntries(categories.map((cat) => [cat.slug, cat.name])),
    [categories]
  );

  const visibleLatestArticles = useMemo(() => {
    if (pageNumber !== 1 || featuredArticles.length === 0) {
      return paginated.items;
    }
    const featuredIds = new Set(featuredArticles.map((a) => a.id));
    const nonFeatured = paginated.items.filter((a) => !featuredIds.has(a.id));
    return nonFeatured.length > 0 ? nonFeatured : paginated.items;
  }, [pageNumber, featuredArticles, paginated.items]);

  const hasPublishedArticles = allPublished.length > 0;
  const isPaginatedView = pageNumber > 1;

  return (
    <div className="pt-20 md:pt-24 pb-24 bg-white text-[#1b1b1b]">
      {/* Cabecera editorial (Masthead) */}
      <header className="bg-[#dae7df]/18 border-b border-[#174532]/12 pb-12 md:pb-16">
        <div className="max-w-6xl mx-auto px-6">
          <BlogBreadcrumbs pageNumber={pageNumber} />

          <div className="mt-5 grid lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-[1px] bg-[#f4b925]" aria-hidden="true" />
                <span className="text-[11.5px] uppercase tracking-[0.14em] font-semibold text-[#174532]">
                  Publicación editorial · FG Perspectiva
                </span>
              </div>

              <h1 className="text-h1 font-bold font-serif text-[#174532] leading-[1.16] tracking-[-0.02em] text-balance mb-4">
                {isPaginatedView
                  ? `Blog FG Perspectiva — Página ${pageNumber}`
                  : 'Blog de FG Perspectiva'}
              </h1>

              <p className="text-subtitle text-[#1b1b1b]/80 leading-[1.65] max-w-[62ch]">
                Artículos, análisis y marcos de criterio sobre estrategia digital, contenidos, SEO, marketing, monetización, inteligencia artificial y desarrollo independiente.
              </p>
            </div>

            <div className="lg:col-span-4 lg:pb-1">
              <BlogSearch
                publishedArticles={repository ? allPublished : undefined}
                categoryMap={categoryMap}
                hasPublishedArticles={hasPublishedArticles}
                idPrefix="blog-home-search"
              />
            </div>
          </div>

          {categories.length > 0 && (
            <div className="mt-10">
              <BlogCategoryNav
                categories={categories}
                activeCategorySlug={null}
                categoryCounts={categoryCounts}
                onSelectCategory={onSelectCategory}
              />
            </div>
          )}
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-6 pt-14 md:pt-16 space-y-16 md:space-y-20">
        {hasError && (
          <div
            role="alert"
            className="border border-[#174532]/20 bg-[#dae7df]/15 p-6 rounded-sm text-[15px] text-[#174532]"
          >
            No fue posible cargar el contenido editorial en este momento. Intenta actualizar la página.
          </div>
        )}

        {/* Destacados editoriales (solo portada, cuando existan artículos publicados destacados) */}
        {!isPaginatedView && !isLoading && featuredArticles.length > 0 && (
          <BlogFeaturedSection
            articles={featuredArticles}
            categoryMap={categoryMap}
          />
        )}

        {/* Listado de últimas publicaciones */}
        <section aria-labelledby="blog-latest-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8 pb-4 border-b border-[#dae7df]">
            <h2
              id="blog-latest-heading"
              className="text-h2 font-bold font-serif text-[#174532] leading-tight"
            >
              {isPaginatedView ? 'Archivo de publicaciones' : 'Últimas publicaciones'}
            </h2>
            {!isLoading && hasPublishedArticles && (
              <p className="text-[13px] font-medium text-[#1b1b1b]/60 tabular-nums">
                {paginated.totalItems === 1
                  ? '1 artículo publicado'
                  : `${paginated.totalItems} artículos publicados`}
              </p>
            )}
          </div>

          <BlogArticleList
            articles={visibleLatestArticles}
            categoryMap={categoryMap}
            layout="grid"
            isLoading={isLoading}
            emptyTitle="Aún no hay artículos publicados"
            emptyDescription="El espacio editorial de FG Perspectiva está configurado con seis áreas temáticas independientes. Los artículos en borrador o revisión permanecen privados hasta su publicación explícita."
          />

          <BlogPagination
            currentPage={paginated.page}
            totalPages={paginated.totalPages}
            basePath={BLOG_URL_BASE}
            onPageChange={onPageChange}
          />
        </section>

        {/* Directorio de las seis categorías editoriales */}
        {categories.length > 0 && (
          <BlogCategoryDirectory
            categories={categories}
            categoryCounts={categoryCounts}
            onSelectCategory={
              onSelectCategory ? (slug) => onSelectCategory(slug) : undefined
            }
          />
        )}
      </div>
    </div>
  );
};

export default BlogHomeView;
