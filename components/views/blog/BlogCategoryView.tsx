import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from '../../../router.tsx';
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
  BlogEmptyState,
  BlogPagination,
  BlogSearch,
} from '../../blog/index.ts';

export interface BlogCategoryInitialData {
  category: BlogCategory | null;
  categories: BlogCategory[];
  categoryCounts: Record<string, number>;
  allCategoryPublishedArticles: BlogArticleSummary[];
  paginatedArticles: BlogPaginatedResult<BlogArticleSummary>;
}

interface BlogCategoryViewProps {
  categorySlug: string;
  pageNumber?: number;
  pageSize?: number;
  repository?: BlogRepository;
  initialData?: BlogCategoryInitialData;
  onSelectCategory?: (slug: string | null) => void;
  onPageChange?: (page: number) => void;
}

const BlogCategoryView: React.FC<BlogCategoryViewProps> = ({
  categorySlug,
  pageNumber = 1,
  pageSize = BLOG_PAGE_SIZE,
  repository,
  initialData,
  onSelectCategory,
  onPageChange,
}) => {
  const activeRepo = repository || getBlogRepository();
  const [category, setCategory] = useState<BlogCategory | null>(
    initialData?.category ?? null
  );
  const [categories, setCategories] = useState<BlogCategory[]>(
    initialData?.categories || []
  );
  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>(
    initialData?.categoryCounts || {}
  );
  const [allCategoryPublished, setAllCategoryPublished] = useState<BlogArticleSummary[]>(
    () => (initialData?.allCategoryPublishedArticles || []).filter(isArticlePublished)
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
      activeRepo.getCategoryBySlug(categorySlug),
      activeRepo.getCategories(),
      activeRepo.getPublishedCategoryCounts(),
      activeRepo.getAllPublishedSummaries(),
      activeRepo.getPublishedSummaries({ categorySlug, page: pageNumber, pageSize }),
    ])
      .then(([cat, allCats, counts, allPub, paged]) => {
        if (cancelled) return;
        setCategory(cat);
        setCategories(allCats);
        setCategoryCounts(counts);
        setAllCategoryPublished(
          allPub.filter((a) => isArticlePublished(a) && a.categorySlug === categorySlug)
        );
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
  }, [activeRepo, categorySlug, initialData, pageNumber, pageSize]);

  const categoryMap = useMemo<Record<string, string>>(
    () => Object.fromEntries(categories.map((cat) => [cat.slug, cat.name])),
    [categories]
  );

  if (!isLoading && !hasError && !category) {
    return (
      <div className="pt-20 md:pt-24 pb-24 bg-white text-[#1b1b1b]">
        <div className="max-w-6xl mx-auto px-6">
          <BlogBreadcrumbs />
          <div className="mt-8">
            <BlogEmptyState
              eyebrow="Categoría no encontrada"
              title="Esta área editorial no existe"
              description="La dirección solicitada no corresponde a ninguna de las seis categorías editoriales del blog de FG Perspectiva."
              actionLabel="Volver al blog"
              actionHref={BLOG_URL_BASE}
              onAction={onSelectCategory ? () => onSelectCategory(null) : undefined}
            />
          </div>
          {categories.length > 0 && (
            <div className="mt-16">
              <BlogCategoryDirectory
                categories={categories}
                categoryCounts={categoryCounts}
                onSelectCategory={
                  onSelectCategory ? (slug) => onSelectCategory(slug) : undefined
                }
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  const numberLabel = category ? String(category.order).padStart(2, '0') : '';

  return (
    <div className="pt-20 md:pt-24 pb-24 bg-white text-[#1b1b1b]">
      {/* Cabecera de categoría */}
      <header className="bg-[#dae7df]/18 border-b border-[#174532]/12 pb-12 md:pb-14">
        <div className="max-w-6xl mx-auto px-6">
          <BlogBreadcrumbs
            category={category}
            pageNumber={pageNumber > 1 ? pageNumber : undefined}
          />

          <div className="mt-5 grid lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-[1px] bg-[#f4b925]" aria-hidden="true" />
                <span className="text-[11.5px] uppercase tracking-[0.14em] font-semibold text-[#174532] tabular-nums">
                  {numberLabel ? `Área editorial ${numberLabel}` : 'Área editorial'}
                </span>
              </div>

              <h1 className="text-h1 font-bold font-serif text-[#174532] leading-[1.18] tracking-[-0.02em] text-balance mb-4">
                {category
                  ? pageNumber > 1
                    ? `${category.name} — Página ${pageNumber}`
                    : category.name
                  : 'Cargando categoría...'}
              </h1>

              {category && (
                <div className="space-y-3 max-w-[64ch]">
                  <p className="text-subtitle text-[#1b1b1b]/82 leading-[1.65]">
                    {category.description}
                  </p>
                  <p className="text-[14px] text-[#1b1b1b]/65 leading-relaxed">
                    <span className="font-semibold text-[#1f513a]">Enfoque editorial:</span>{' '}
                    {category.editorialFocus}
                  </p>
                </div>
              )}
            </div>

            {category && (
              <div className="lg:col-span-4 lg:pb-1">
                <BlogSearch
                  publishedArticles={repository ? allCategoryPublished : undefined}
                  categoryMap={categoryMap}
                  categorySlug={category.slug}
                  categoryName={category.name}
                  hasPublishedArticles={allCategoryPublished.length > 0}
                  idPrefix={`blog-cat-search-${category.slug}`}
                />
              </div>
            )}
          </div>

          {categories.length > 0 && (
            <div className="mt-10">
              <BlogCategoryNav
                categories={categories}
                activeCategorySlug={categorySlug}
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
            No fue posible cargar los artículos de esta categoría en este momento.
          </div>
        )}

        <section aria-labelledby="blog-category-articles-heading">
          <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8 pb-4 border-b border-[#dae7df]">
            <h2
              id="blog-category-articles-heading"
              className="text-h2 font-bold font-serif text-[#174532] leading-tight"
            >
              Artículos publicados
            </h2>
            {!isLoading && (
              <p className="text-[13px] font-medium text-[#1b1b1b]/60 tabular-nums">
                {paginated.totalItems === 0
                  ? 'Sin artículos publicados'
                  : paginated.totalItems === 1
                  ? '1 artículo publicado'
                  : `${paginated.totalItems} artículos publicados`}
              </p>
            )}
          </div>

          <BlogArticleList
            articles={paginated.items}
            categoryMap={categoryMap}
            layout="grid"
            isLoading={isLoading}
            emptyTitle="Aún no hay artículos publicados en esta categoría"
            emptyDescription="Esta área editorial está lista para recibir sus próximas publicaciones revisadas y aprobadas. Los borradores en preparación no aparecen públicamente."
            emptyActionLabel="Volver al blog"
            emptyActionHref={BLOG_URL_BASE}
          />

          {category && (
            <BlogPagination
              currentPage={paginated.page}
              totalPages={paginated.totalPages}
              basePath={category.path}
              onPageChange={onPageChange}
            />
          )}

          <div className="mt-10 pt-6 border-t border-[#dae7df]/60">
            <Link
              href={BLOG_URL_BASE}
              onClick={(e) => {
                if (onSelectCategory) {
                  e.preventDefault();
                  onSelectCategory(null);
                }
              }}
              className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#1f513a] hover:text-[#174532] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Volver a todas las áreas del blog</span>
            </Link>
          </div>
        </section>

        {categories.length > 1 && (
          <BlogCategoryDirectory
            categories={categories}
            categoryCounts={categoryCounts}
            heading="Otras áreas editoriales"
            description="Continúa explorando el resto de categorías independientes del blog de FG Perspectiva."
            excludeCategorySlug={categorySlug}
            onSelectCategory={
              onSelectCategory ? (slug) => onSelectCategory(slug) : undefined
            }
          />
        )}
      </div>
    </div>
  );
};

export default BlogCategoryView;
