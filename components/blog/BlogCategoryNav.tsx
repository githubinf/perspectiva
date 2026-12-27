import React from 'react';
import { Link } from '../../router.tsx';
import { BLOG_URL_BASE, type BlogCategory } from '../../blog/types.ts';

interface BlogCategoryNavProps {
  categories: BlogCategory[];
  activeCategorySlug?: string | null;
  categoryCounts?: Record<string, number>;
  showAllLink?: boolean;
  onSelectCategory?: (categorySlug: string | null) => void;
  ariaLabel?: string;
}

const BlogCategoryNav: React.FC<BlogCategoryNavProps> = ({
  categories,
  activeCategorySlug = null,
  categoryCounts,
  showAllLink = true,
  onSelectCategory,
  ariaLabel = 'Categorías editoriales del blog',
}) => {
  const isAllActive = !activeCategorySlug;

  const baseItemClass =
    'inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-2.5 text-[13.5px] font-medium border-b-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs min-h-[44px]';

  const getItemClass = (isActive: boolean) =>
    isActive
      ? `${baseItemClass} border-[#174532] text-[#174532] font-semibold`
      : `${baseItemClass} border-transparent text-[#1b1b1b]/70 hover:text-[#174532] hover:border-[#4db380]/60`;

  const handleClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    slug: string | null
  ) => {
    if (onSelectCategory) {
      e.preventDefault();
      onSelectCategory(slug);
    }
  };

  return (
    <nav
      aria-label={ariaLabel}
      className="border-b border-[#dae7df] overflow-x-auto lg:overflow-visible custom-scrollbar"
    >
      <ul className="flex items-center gap-6 min-w-max lg:min-w-0 lg:flex-wrap lg:gap-x-7 lg:gap-y-1">
        {showAllLink && (
          <li>
            <Link
              href={BLOG_URL_BASE}
              aria-current={isAllActive ? 'page' : undefined}
              onClick={(e) => handleClick(e, null)}
              className={getItemClass(isAllActive)}
            >
              <span>Todas las áreas</span>
            </Link>
          </li>
        )}

        {categories.map((category) => {
          const isActive = activeCategorySlug === category.slug;
          const count = categoryCounts?.[category.slug];

          return (
            <li key={category.id}>
              <Link
                href={category.path}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleClick(e, category.slug)}
                className={getItemClass(isActive)}
              >
                <span>{category.name}</span>
                {typeof count === 'number' && count > 0 && (
                  <span className="text-[12px] text-[#1b1b1b]/45 tabular-nums">
                    ({count})
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default BlogCategoryNav;
