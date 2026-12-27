import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from '../../../router.tsx';
import { getBlogRepository } from '../../../blog/blogRepository.ts';
import {
  BLOG_URL_BASE,
  isArticlePublished,
  type BlogArticle,
  type BlogArticleSummary,
  type BlogCategory,
  type BlogRepository,
} from '../../../blog/types.ts';
import {
  BlogArticleBody,
  BlogBreadcrumbs,
  BlogEmptyState,
  BlogMediaFrame,
  BlogRelatedArticles,
  formatBlogDateEs,
  formatReadingTime,
  slugifyHeadingId,
} from '../../blog/index.ts';

export interface BlogArticleInitialData {
  article: BlogArticle | null;
  category: BlogCategory | null;
  categories: BlogCategory[];
  relatedArticles: BlogArticleSummary[];
}

interface BlogArticleViewProps {
  articleSlug: string;
  repository?: BlogRepository;
  initialData?: BlogArticleInitialData;
}

interface HeadingOutlineItem {
  id: string;
  text: string;
}

const BlogArticleView: React.FC<BlogArticleViewProps> = ({
  articleSlug,
  repository,
  initialData,
}) => {
  const activeRepo = repository || getBlogRepository();
  const articleContentRef = useRef<HTMLElement>(null);

  const [article, setArticle] = useState<BlogArticle | null>(() =>
    initialData?.article && isArticlePublished(initialData.article)
      ? initialData.article
      : null
  );
  const [category, setCategory] = useState<BlogCategory | null>(
    initialData?.category ?? null
  );
  const [categories, setCategories] = useState<BlogCategory[]>(
    initialData?.categories || []
  );
  const [relatedArticles, setRelatedArticles] = useState<BlogArticleSummary[]>(
    () => (initialData?.relatedArticles || []).filter(isArticlePublished)
  );
  const [isLoading, setIsLoading] = useState<boolean>(!initialData);
  const [hasError, setHasError] = useState<boolean>(false);
  const [readProgress, setReadProgress] = useState<number>(0);

  useEffect(() => {
    if (initialData) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);
    setHasError(false);

    Promise.all([
      activeRepo.getPublishedArticleBySlug(articleSlug),
      activeRepo.getCategories(),
      activeRepo.getRelatedPublishedArticles(articleSlug, 3),
    ])
      .then(([loadedArticle, allCategories, related]) => {
        if (cancelled) return;
        const safeArticle =
          loadedArticle && isArticlePublished(loadedArticle)
            ? loadedArticle
            : null;
        setArticle(safeArticle);
        setCategories(allCategories);
        setCategory(
          safeArticle
            ? allCategories.find((c) => c.slug === safeArticle.categorySlug) || null
            : null
        );
        setRelatedArticles(
          safeArticle ? related.filter(isArticlePublished) : []
        );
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
  }, [activeRepo, articleSlug, initialData]);

  useEffect(() => {
    if (typeof window === 'undefined' || !article) return;

    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setReadProgress(0);
      return;
    }

    const handleScroll = () => {
      const node = articleContentRef.current;
      if (!node) return;
      const rect = node.getBoundingClientRect();
      const totalScrollable = Math.max(1, node.offsetHeight - window.innerHeight * 0.65);
      const scrolled = Math.min(Math.max(0, -rect.top), totalScrollable);
      setReadProgress(scrolled / totalScrollable);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [article]);

  const categoryMap = useMemo<Record<string, string>>(
    () => Object.fromEntries(categories.map((cat) => [cat.slug, cat.name])),
    [categories]
  );

  const outlineItems = useMemo<HeadingOutlineItem[]>(() => {
    if (!article) return [];
    return article.content
      .filter((block): block is { type: 'heading'; level: 2 | 3; id?: string; text: string } =>
        block.type === 'heading' && block.level === 2
      )
      .map((block) => ({
        id: block.id || slugifyHeadingId(block.text),
        text: block.text,
      }));
  }, [article]);

  if (isLoading) {
    return (
      <div className="pt-20 md:pt-24 pb-24 bg-white text-[#1b1b1b]">
        <div className="max-w-5xl mx-auto px-6 space-y-6" aria-busy="true" aria-label="Cargando artículo">
          <div className="h-4 w-48 bg-[#dae7df]/45 rounded-xs animate-pulse" />
          <div className="h-10 w-3/4 bg-[#dae7df]/45 rounded-xs animate-pulse" />
          <div className="h-5 w-2/3 bg-[#dae7df]/30 rounded-xs animate-pulse" />
          <div className="aspect-[16/9] w-full bg-[#dae7df]/25 rounded-sm animate-pulse mt-6" />
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="pt-20 md:pt-24 pb-24 bg-white text-[#1b1b1b]">
        <div className="max-w-5xl mx-auto px-6">
          <BlogBreadcrumbs />
          <div className="mt-8">
            <BlogEmptyState
              eyebrow="Error de lectura"
              title="No fue posible cargar el artículo"
              description="Ocurrió un problema al consultar este contenido editorial. Intenta recargar la página o vuelve al índice principal del blog."
              actionLabel="Volver al blog"
              actionHref={BLOG_URL_BASE}
            />
          </div>
        </div>
      </div>
    );
  }

  // Strictly block drafts, in_review, archived, and unknown slugs from rendering publicly.
  if (!article) {
    return (
      <div className="pt-20 md:pt-24 pb-24 bg-white text-[#1b1b1b]">
        <div className="max-w-5xl mx-auto px-6">
          <BlogBreadcrumbs />
          <div className="mt-8">
            <BlogEmptyState
              eyebrow="Contenido no disponible"
              title="Este artículo no está disponible públicamente"
              description="El artículo solicitado no existe o todavía no ha sido publicado. En el blog de FG Perspectiva solo se muestran contenidos revisados y publicados."
              actionLabel="Explorar el blog"
              actionHref={BLOG_URL_BASE}
            />
          </div>
        </div>
      </div>
    );
  }

  const publishedDate = formatBlogDateEs(article.publishedAt);
  const updatedDate =
    article.updatedAt && article.updatedAt !== article.publishedAt
      ? formatBlogDateEs(article.updatedAt)
      : '';
  const readingTime = formatReadingTime(article.readingTimeMinutes);

  return (
    <div className="pt-20 md:pt-24 pb-24 bg-white text-[#1b1b1b]">
      {/* Indicador sutil de progreso de lectura (solo transform, compositor-only) */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] z-[60] pointer-events-none"
      >
        <div
          className="h-full bg-[#4db380] origin-left transition-transform duration-100 ease-out"
          style={{ transform: `scaleX(${readProgress})` }}
        />
      </div>

      <article ref={articleContentRef} className="w-full">
        <header className="max-w-5xl mx-auto px-6 pb-10 border-b border-[#dae7df]">
          <BlogBreadcrumbs category={category} article={article} />

          <div className="mt-6 max-w-[68ch]">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[13px] font-medium text-[#1f513a] mb-4">
              {category && (
                <Link
                  href={category.path}
                  className="hover:text-[#174532] hover:underline underline-offset-4 decoration-[#4db380]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
                >
                  {category.name}
                </Link>
              )}
              {category && publishedDate && (
                <span aria-hidden="true" className="text-[#1b1b1b]/30">·</span>
              )}
              {publishedDate && (
                <time dateTime={article.publishedAt || undefined} className="text-[#1b1b1b]/65">
                  {publishedDate}
                </time>
              )}
              <span aria-hidden="true" className="text-[#1b1b1b]/30">·</span>
              <span className="text-[#1b1b1b]/65">{readingTime}</span>
            </div>

            <h1 className="text-h1 font-bold font-serif text-[#174532] leading-[1.18] tracking-[-0.02em] text-balance mb-4">
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="text-subtitle font-serif italic text-[#174532]/82 leading-[1.58] mb-6">
                {article.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-[#1b1b1b]/75 pt-4 border-t border-[#dae7df]/75">
              <span>
                Por{' '}
                {article.author.url ? (
                  <Link
                    href={article.author.url}
                    className="font-semibold text-[#174532] hover:underline underline-offset-4 decoration-[#4db380]/70"
                  >
                    {article.author.name}
                  </Link>
                ) : (
                  <span className="font-semibold text-[#174532]">{article.author.name}</span>
                )}
              </span>
              {article.author.role && (
                <>
                  <span aria-hidden="true" className="text-[#1b1b1b]/30">·</span>
                  <span className="text-[#1b1b1b]/65">{article.author.role}</span>
                </>
              )}
              {updatedDate && (
                <>
                  <span aria-hidden="true" className="text-[#1b1b1b]/30">·</span>
                  <span className="text-[13px] text-[#1b1b1b]/55">
                    Actualizado el {updatedDate}
                  </span>
                </>
              )}
            </div>
          </div>

          {article.coverImage && (
            <div className="mt-10 max-w-4xl">
              <BlogMediaFrame
                asset={article.coverImage}
                fallbackTitle={article.title}
                aspectClassName="aspect-[16/9]"
                eager
                showCaption
              />
            </div>
          )}
        </header>

        {/* Cuerpo editorial con índice lateral sobrio en escritorio */}
        <div className="max-w-5xl mx-auto px-6 pt-12">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-start">
            <div className={outlineItems.length > 0 ? 'lg:col-span-8' : 'lg:col-span-10'}>
              <BlogArticleBody blocks={article.content} />

              {article.tags.length > 0 && (
                <div className="mt-12 pt-6 border-t border-[#dae7df] max-w-[68ch]">
                  <p className="text-[12.5px] font-medium text-[#1b1b1b]/60 leading-relaxed">
                    <span className="font-semibold text-[#174532]">Temas:</span>{' '}
                    {article.tags.join(' · ')}
                  </p>
                </div>
              )}

              <div className="mt-10 pt-6 border-t border-[#dae7df]/75 max-w-[68ch] flex flex-wrap items-center justify-between gap-4">
                {category ? (
                  <Link
                    href={category.path}
                    className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#1f513a] hover:text-[#174532] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Más en {category.name}</span>
                  </Link>
                ) : (
                  <Link
                    href={BLOG_URL_BASE}
                    className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#1f513a] hover:text-[#174532] transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Volver al blog</span>
                  </Link>
                )}
              </div>
            </div>

            {outlineItems.length > 0 && (
              <aside
                aria-label="Índice del artículo"
                className="hidden lg:block lg:col-span-4 lg:sticky lg:top-28 pt-1"
              >
                <div className="border-t border-[#dae7df] pt-5">
                  <p className="text-[11.5px] uppercase tracking-[0.14em] font-semibold text-[#1f513a] mb-4">
                    En este artículo
                  </p>
                  <nav aria-label="Secciones del artículo">
                    <ol className="space-y-2.5 text-[13.5px] leading-snug text-[#1b1b1b]/70">
                      {outlineItems.map((item, idx) => (
                        <li key={item.id} className="flex items-baseline gap-2.5">
                          <span className="text-[12px] font-medium text-[#4db380] tabular-nums shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <a
                            href={`#${item.id}`}
                            className="hover:text-[#174532] hover:underline underline-offset-4 decoration-[#4db380]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
                          >
                            {item.text}
                          </a>
                        </li>
                      ))}
                    </ol>
                  </nav>
                </div>
              </aside>
            )}
          </div>

          <BlogRelatedArticles
            articles={relatedArticles}
            categoryMap={categoryMap}
          />
        </div>
      </article>
    </div>
  );
};

export default BlogArticleView;
