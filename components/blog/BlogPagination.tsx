import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from '../../router.tsx';

interface BlogPaginationProps {
  currentPage: number;
  totalPages: number;
  /** Base path ending in trailing slash, e.g. `/blog/` or `/blog/categoria/seo/` */
  basePath: string;
  onPageChange?: (page: number) => void;
}

function buildPageHref(basePath: string, page: number): string {
  const normalized = basePath.endsWith('/') ? basePath : `${basePath}/`;
  if (page <= 1) return normalized;
  return `${normalized}pagina/${page}/`;
}

function getPageNumbers(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: Array<number | 'ellipsis'> = [1];
  const left = Math.max(2, currentPage - 1);
  const right = Math.min(totalPages - 1, currentPage + 1);

  if (left > 2) pages.push('ellipsis');
  for (let p = left; p <= right; p += 1) pages.push(p);
  if (right < totalPages - 1) pages.push('ellipsis');
  pages.push(totalPages);

  return pages;
}

const BlogPagination: React.FC<BlogPaginationProps> = ({
  currentPage,
  totalPages,
  basePath,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);
  const hasPrev = currentPage > 1;
  const hasNext = currentPage < totalPages;

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, page: number) => {
    if (onPageChange) {
      e.preventDefault();
      onPageChange(page);
    }
  };

  return (
    <nav
      aria-label="Paginación de artículos"
      className="mt-14 pt-8 border-t border-[#dae7df] flex flex-col sm:flex-row items-center justify-between gap-4"
    >
      <p className="text-[13px] text-[#1b1b1b]/65 tabular-nums">
        Página <span className="font-semibold text-[#174532]">{currentPage}</span> de{' '}
        <span className="font-semibold text-[#174532]">{totalPages}</span>
      </p>

      <div className="flex items-center gap-1.5">
        {hasPrev ? (
          <Link
            href={buildPageHref(basePath, currentPage - 1)}
            rel="prev"
            onClick={(e) => handleNav(e, currentPage - 1)}
            className="inline-flex items-center gap-1 min-h-[44px] px-3.5 text-[13.5px] font-medium text-[#174532] border border-[#dae7df] rounded-sm hover:border-[#174532]/50 hover:bg-[#dae7df]/20 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Anterior</span>
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex items-center gap-1 min-h-[44px] px-3.5 text-[13.5px] font-medium text-[#1b1b1b]/30 border border-[#dae7df]/60 rounded-sm whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Anterior</span>
          </span>
        )}

        <ul className="hidden sm:flex items-center gap-1">
          {pages.map((entry, idx) =>
            entry === 'ellipsis' ? (
              <li
                key={`ellipsis-${idx}`}
                className="px-2 text-[13.5px] text-[#1b1b1b]/45 select-none"
                aria-hidden="true"
              >
                …
              </li>
            ) : (
              <li key={entry}>
                <Link
                  href={buildPageHref(basePath, entry)}
                  aria-current={entry === currentPage ? 'page' : undefined}
                  onClick={(e) => handleNav(e, entry)}
                  className={`inline-flex items-center justify-center min-w-[40px] min-h-[44px] px-2.5 text-[13.5px] tabular-nums rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] ${
                    entry === currentPage
                      ? 'bg-[#174532] text-white font-semibold'
                      : 'text-[#1b1b1b]/75 hover:bg-[#dae7df]/30 hover:text-[#174532]'
                  }`}
                >
                  {entry}
                </Link>
              </li>
            )
          )}
        </ul>

        {hasNext ? (
          <Link
            href={buildPageHref(basePath, currentPage + 1)}
            rel="next"
            onClick={(e) => handleNav(e, currentPage + 1)}
            className="inline-flex items-center gap-1 min-h-[44px] px-3.5 text-[13.5px] font-medium text-[#174532] border border-[#dae7df] rounded-sm hover:border-[#174532]/50 hover:bg-[#dae7df]/20 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532]"
          >
            <span>Siguiente</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            className="inline-flex items-center gap-1 min-h-[44px] px-3.5 text-[13.5px] font-medium text-[#1b1b1b]/30 border border-[#dae7df]/60 rounded-sm whitespace-nowrap shrink-0"
          >
            <span>Siguiente</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
};

export default BlogPagination;
