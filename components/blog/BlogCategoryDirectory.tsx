import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '../../router.tsx';
import type { BlogCategory } from '../../blog/types.ts';
import { formatArticleCountEs } from './formatters.ts';

interface BlogCategoryDirectoryProps {
  categories: BlogCategory[];
  categoryCounts?: Record<string, number>;
  heading?: string;
  description?: string;
  excludeCategorySlug?: string;
  onSelectCategory?: (slug: string) => void;
}

const BlogCategoryDirectory: React.FC<BlogCategoryDirectoryProps> = ({
  categories,
  categoryCounts = {},
  heading = 'Seis áreas editoriales',
  description = 'Una taxonomía editorial independiente organizada para profundizar en estrategia, contenidos, audiencias, monetización, tecnología aplicada y trabajo independiente.',
  excludeCategorySlug,
  onSelectCategory,
}) => {
  const visibleCategories = excludeCategorySlug
    ? categories.filter((c) => c.slug !== excludeCategorySlug)
    : categories;

  if (visibleCategories.length === 0) return null;

  return (
    <section aria-labelledby="blog-categories-heading">
      <div className="max-w-[66ch] mb-10">
        <div className="flex items-center gap-3 mb-4">
          <span className="w-7 h-[1px] bg-[#f4b925]" aria-hidden="true" />
          <span className="text-[12px] uppercase tracking-[0.14em] font-semibold text-[#1f513a]">
            Índice temático
          </span>
        </div>
        <h2
          id="blog-categories-heading"
          className="text-h2 font-bold font-serif text-[#174532] leading-tight text-balance mb-3"
        >
          {heading}
        </h2>
        <p className="text-body text-[#1b1b1b]/75 leading-[1.68]">
          {description}
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-0 border-t border-[#dae7df]">
        {visibleCategories.map((category) => {
          const count = categoryCounts[category.slug] || 0;
          const numberLabel = String(category.order).padStart(2, '0');

          return (
            <div
              key={category.id}
              className="group py-7 border-b border-[#dae7df] flex flex-col justify-between"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3 mb-2.5">
                  <span className="text-[12.5px] font-semibold tracking-[0.1em] text-[#1f513a] tabular-nums">
                    {numberLabel}.
                  </span>
                  <span className="text-[12.5px] text-[#1b1b1b]/55 tabular-nums">
                    {formatArticleCountEs(count)}
                  </span>
                </div>

                <h3 className="font-serif text-[20px] font-bold text-[#174532] leading-snug text-balance mb-2.5">
                  <Link
                    href={category.path}
                    onClick={(e) => {
                      if (onSelectCategory) {
                        e.preventDefault();
                        onSelectCategory(category.slug);
                      }
                    }}
                    className="hover:text-[#1f513a] hover:underline underline-offset-4 decoration-[#4db380]/70 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
                  >
                    {category.name}
                  </Link>
                </h3>

                <p className="text-[14.5px] leading-[1.65] text-[#1b1b1b]/75 mb-5">
                  {category.description}
                </p>
              </div>

              <Link
                href={category.path}
                onClick={(e) => {
                  if (onSelectCategory) {
                    e.preventDefault();
                    onSelectCategory(category.slug);
                  }
                }}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#174532] hover:text-[#1f513a] transition-colors mt-auto w-fit whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#174532] rounded-xs"
              >
                <span>Explorar categoría</span>
                <ArrowRight
                  className="w-3.5 h-3.5 text-[#4db380] transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default BlogCategoryDirectory;
