import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { Link } from '../../router.tsx';
import {
  normalizeBlogSearchText,
  searchPublishedBlogArticles,
  type BlogSearchResult,
} from '../../blog/search.ts';
import { isArticlePublished, type BlogArticleSummary } from '../../blog/types.ts';
import { formatBlogDateEs, formatReadingTime } from './formatters.ts';

interface BlogSearchProps {
  /**
   * Optional list of already-fetched published articles from a custom BlogRepository.
   * When omitted, delegates directly to `searchPublishedBlogArticles()` from `blog/search.ts`.
   */
  publishedArticles?: BlogArticleSummary[];
  categoryMap?: Record<string, string>;
  categorySlug?: string;
  categoryName?: string;
  hasPublishedArticles?: boolean;
  idPrefix?: string;
  placeholder?: string;
}

function searchProvidedPublished(
  rawQuery: string,
  articles: BlogArticleSummary[],
  categoryMap: Record<string, string>,
  categorySlug?: string
): BlogSearchResult[] {
  const normalizedQuery = normalizeBlogSearchText(rawQuery);
  if (!normalizedQuery) return [];

  const tokens = normalizedQuery
    .split(' ')
    .filter((token) => token.length >= 2);
  if (tokens.length === 0) return [];

  const results: BlogSearchResult[] = [];

  for (const article of articles) {
    if (!isArticlePublished(article)) continue;
    if (categorySlug && article.categorySlug !== categorySlug) continue;

    const catName = categoryMap[article.categorySlug] || '';
    const title = normalizeBlogSearchText(article.title);
    const subtitle = normalizeBlogSearchText(article.subtitle || '');
    const excerpt = normalizeBlogSearchText(article.excerpt);
    const tags = normalizeBlogSearchText(article.tags.join(' '));
    const category = normalizeBlogSearchText(catName);

    let score = 0;
    if (title.includes(normalizedQuery)) score += 30;
    else if (`${title} ${subtitle} ${excerpt} ${tags} ${category}`.includes(normalizedQuery)) {
      score += 12;
    }

    let matchedTokens = 0;
    for (const token of tokens) {
      let matched = false;
      if (title.includes(token)) { score += 10; matched = true; }
      if (tags.includes(token)) { score += 6; matched = true; }
      if (subtitle.includes(token)) { score += 5; matched = true; }
      if (category.includes(token)) { score += 4; matched = true; }
      if (excerpt.includes(token)) { score += 3; matched = true; }
      if (matched) matchedTokens += 1;
    }

    if (matchedTokens === tokens.length) score += 8;
    if (score > 0 && matchedTokens > 0) {
      results.push({ article, categoryName: catName, score });
    }
  }

  return results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const tA = a.article.publishedAt ? Date.parse(a.article.publishedAt) : 0;
    const tB = b.article.publishedAt ? Date.parse(b.article.publishedAt) : 0;
    return tB - tA;
  });
}

const BlogSearch: React.FC<BlogSearchProps> = ({
  publishedArticles,
  categoryMap = {},
  categorySlug,
  categoryName,
  hasPublishedArticles,
  idPrefix = 'blog-search',
  placeholder,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const trimmedQuery = query.trim();
  const inputId = `${idPrefix}-input`;
  const resultsId = `${idPrefix}-results`;

  const resolvedHasArticles =
    typeof hasPublishedArticles === 'boolean'
      ? hasPublishedArticles
      : publishedArticles
      ? publishedArticles.filter(isArticlePublished).length > 0
      : false;

  const results = useMemo<BlogSearchResult[]>(() => {
    if (!trimmedQuery) return [];
    if (publishedArticles) {
      return searchProvidedPublished(
        trimmedQuery,
        publishedArticles,
        categoryMap,
        categorySlug
      ).slice(0, 8);
    }
    return searchPublishedBlogArticles(trimmedQuery, {
      categorySlug,
      limit: 8,
    });
  }, [trimmedQuery, publishedArticles, categoryMap, categorySlug]);

  const handleClear = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const resolvedPlaceholder =
    placeholder ||
    (categoryName ? 'Buscar en esta área...' : 'Buscar artículos o temas...');

  const accessibleLabel =
    placeholder ||
    (categoryName
      ? `Buscar artículos en ${categoryName}`
      : 'Buscar artículos del blog por tema, concepto o palabra clave');

  return (
    <div className="w-full">
      <form
        role="search"
        aria-label={categoryName ? `Buscar en ${categoryName}` : 'Buscar artículos del blog'}
        onSubmit={(e) => e.preventDefault()}
        className="relative"
      >
        <label htmlFor={inputId} className="sr-only">
          {accessibleLabel}
        </label>

        <div className="relative flex items-center">
          <Search
            className="w-4 h-4 text-[#1f513a]/65 absolute left-4 pointer-events-none"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            id={inputId}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={resolvedPlaceholder}
            autoComplete="off"
            aria-controls={trimmedQuery ? resultsId : undefined}
            className={`w-full min-h-[48px] pl-11 ${
              query ? 'pr-11' : 'pr-4'
            } py-3 bg-white border border-[#174532]/20 rounded-sm text-[15px] text-[#1b1b1b] placeholder:text-[#1b1b1b]/45 focus-visible:outline-none focus-visible:border-[#174532] focus-visible:ring-2 focus-visible:ring-[#174532]/20 transition-colors`}
          />
          {query && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 min-w-[36px] min-h-[36px] flex items-center justify-center text-[#1b1b1b]/55 hover:text-[#174532] transition-colors cursor-pointer rounded-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </form>

      {trimmedQuery && (
        <div
          id={resultsId}
          aria-live="polite"
          className="mt-4 border-t border-b border-[#dae7df] bg-[#dae7df]/10 px-4 sm:px-5 py-4"
        >
          {results.length > 0 ? (
            <div>
              <p className="text-[12.5px] font-medium text-[#1b1b1b]/65 mb-3 tabular-nums">
                {results.length === 1
                  ? '1 artículo encontrado'
                  : `${results.length} artículos encontrados`}
              </p>
              <ul className="divide-y divide-[#dae7df]/80">
                {results.map(({ article, categoryName: matchedCategory }) => {
                  const formattedDate = formatBlogDateEs(article.publishedAt);
                  return (
                    <li key={article.id} className="py-3.5 first:pt-1 last:pb-1">
                      <Link
                        href={article.path}
                        className="group flex items-start justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] font-medium text-[#1f513a] mb-1">
                            {matchedCategory && <span>{matchedCategory}</span>}
                            {matchedCategory && formattedDate && (
                              <span aria-hidden="true" className="text-[#1b1b1b]/30">·</span>
                            )}
                            {formattedDate && (
                              <time dateTime={article.publishedAt || undefined} className="text-[#1b1b1b]/60">
                                {formattedDate}
                              </time>
                            )}
                            <span aria-hidden="true" className="text-[#1b1b1b]/30">·</span>
                            <span className="text-[#1b1b1b]/60">
                              {formatReadingTime(article.readingTimeMinutes)}
                            </span>
                          </div>
                          <p className="font-serif text-[16.5px] font-bold text-[#174532] leading-snug group-hover:underline underline-offset-4 decoration-[#4db380]/70">
                            {article.title}
                          </p>
                          <p className="text-[14px] text-[#1b1b1b]/70 mt-1 line-clamp-2">
                            {article.excerpt}
                          </p>
                        </div>
                        <ArrowRight
                          className="w-4 h-4 text-[#4db380] shrink-0 mt-1 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <p className="text-[14.5px] text-[#1b1b1b]/75 leading-relaxed">
              {resolvedHasArticles
                ? `No se encontraron artículos publicados para «${trimmedQuery}». Prueba con otro término o navega por las categorías editoriales.`
                : 'Todavía no hay artículos publicados disponibles en el buscador. Los borradores en preparación no se muestran en el índice público.'}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default BlogSearch;
