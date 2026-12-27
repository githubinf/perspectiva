import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '../../router.tsx';
import type { BlogArticleSummary } from '../../blog/types.ts';
import { formatBlogDateEs, formatReadingTime } from './formatters.ts';
import BlogMediaFrame from './BlogMediaFrame.tsx';

export type BlogArticleCardVariant = 'lead' | 'standard' | 'compact';

interface BlogArticleCardProps {
  article: BlogArticleSummary;
  categoryName?: string;
  variant?: BlogArticleCardVariant;
  className?: string;
}

const BlogArticleCard: React.FC<BlogArticleCardProps> = ({
  article,
  categoryName,
  variant = 'standard',
  className = '',
}) => {
  const formattedDate = formatBlogDateEs(article.publishedAt);
  const readingTime = formatReadingTime(article.readingTimeMinutes);

  if (variant === 'lead') {
    return (
      <article className={`group grid lg:grid-cols-12 gap-8 lg:gap-10 items-stretch ${className}`}>
        <div className="lg:col-span-7 flex">
          <Link
            href={article.path}
            className="block w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] focus-visible:ring-offset-2 rounded-sm"
            aria-label={`Leer artículo destacado: ${article.title}`}
          >
            <BlogMediaFrame
              asset={article.coverImage}
              fallbackTitle={article.title}
              aspectClassName="aspect-[16/10] lg:h-full lg:aspect-auto min-h-[260px]"
              eager
            />
          </Link>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12.5px] font-medium text-[#1f513a] mb-3">
            {categoryName && <span>{categoryName}</span>}
            {categoryName && formattedDate && <span aria-hidden="true" className="text-[#1b1b1b]/30">·</span>}
            {formattedDate && <time dateTime={article.publishedAt || undefined} className="text-[#1b1b1b]/65">{formattedDate}</time>}
            <span aria-hidden="true" className="text-[#1b1b1b]/30">·</span>
            <span className="text-[#1b1b1b]/65">{readingTime}</span>
          </div>

          <h3 className="font-serif text-[26px] sm:text-[30px] lg:text-[32px] font-bold leading-[1.22] tracking-[-0.015em] text-[#174532] text-balance mb-4">
            <Link
              href={article.path}
              className="hover:text-[#1f513a] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
            >
              {article.title}
            </Link>
          </h3>

          <p className="text-body text-[#1b1b1b]/80 leading-[1.68] mb-6 max-w-[56ch]">
            {article.excerpt}
          </p>

          <div className="flex items-center justify-between gap-4 pt-4 border-t border-[#dae7df]">
            <span className="text-[13.5px] font-medium text-[#1b1b1b]/75">
              {article.author.name}
            </span>
            <Link
              href={article.path}
              className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#174532] hover:text-[#1f513a] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
            >
              <span>Leer artículo</span>
              <ArrowRight className="w-4 h-4 text-[#4db380] transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className={`group py-6 first:pt-0 border-b border-[#dae7df]/80 last:border-b-0 ${className}`}>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] font-medium text-[#1f513a] mb-2">
          {categoryName && <span>{categoryName}</span>}
          {categoryName && formattedDate && <span aria-hidden="true" className="text-[#1b1b1b]/30">·</span>}
          {formattedDate && <time dateTime={article.publishedAt || undefined} className="text-[#1b1b1b]/60">{formattedDate}</time>}
          <span aria-hidden="true" className="text-[#1b1b1b]/30">·</span>
          <span className="text-[#1b1b1b]/60">{readingTime}</span>
        </div>

        <h3 className="font-serif text-[19px] sm:text-[21px] font-bold leading-[1.32] text-[#174532] text-balance mb-2">
          <Link
            href={article.path}
            className="hover:text-[#1f513a] hover:underline underline-offset-4 decoration-[#4db380]/70 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
          >
            {article.title}
          </Link>
        </h3>

        <p className="text-[15px] leading-[1.62] text-[#1b1b1b]/75 line-clamp-2 max-w-[68ch]">
          {article.excerpt}
        </p>
      </article>
    );
  }

  return (
    <article className={`group flex flex-col h-full ${className}`}>
      {article.coverImage && (
        <Link
          href={article.path}
          className="block mb-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] focus-visible:ring-offset-2 rounded-sm"
          aria-label={`Leer artículo: ${article.title}`}
        >
          <BlogMediaFrame
            asset={article.coverImage}
            fallbackTitle={article.title}
            aspectClassName="aspect-[16/10]"
          />
        </Link>
      )}

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px] font-medium text-[#1f513a] mb-2.5">
        {categoryName && <span>{categoryName}</span>}
        {categoryName && formattedDate && <span aria-hidden="true" className="text-[#1b1b1b]/30">·</span>}
        {formattedDate && <time dateTime={article.publishedAt || undefined} className="text-[#1b1b1b]/60">{formattedDate}</time>}
        <span aria-hidden="true" className="text-[#1b1b1b]/30">·</span>
        <span className="text-[#1b1b1b]/60">{readingTime}</span>
      </div>

      <h3 className="font-serif text-[20px] sm:text-[21px] font-bold leading-[1.32] text-[#174532] text-balance mb-2.5">
        <Link
          href={article.path}
          className="hover:text-[#1f513a] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
        >
          {article.title}
        </Link>
      </h3>

      <p className="text-[15px] leading-[1.64] text-[#1b1b1b]/75 mb-5 flex-grow line-clamp-3">
        {article.excerpt}
      </p>

      <div className="pt-3.5 border-t border-[#dae7df]/80 flex items-center justify-between gap-3 mt-auto">
        <span className="text-[13px] font-medium text-[#1b1b1b]/70 truncate">
          {article.author.name}
        </span>
        <Link
          href={article.path}
          className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#174532] hover:text-[#1f513a] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
        >
          <span>Leer</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#4db380] transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
};

export default BlogArticleCard;
