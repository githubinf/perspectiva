import React from 'react';
import type { BlogArticleSummary } from '../../blog/types.ts';
import BlogArticleCard from './BlogArticleCard.tsx';

interface BlogRelatedArticlesProps {
  articles: BlogArticleSummary[];
  categoryMap?: Record<string, string>;
}

const BlogRelatedArticles: React.FC<BlogRelatedArticlesProps> = ({
  articles,
  categoryMap = {},
}) => {
  if (articles.length === 0) return null;

  return (
    <section
      aria-labelledby="blog-related-heading"
      className="mt-16 pt-12 border-t border-[#dae7df]"
    >
      <div className="flex items-center gap-3 mb-3">
        <span className="w-7 h-[1px] bg-[#f4b925]" aria-hidden="true" />
        <span className="text-[12px] uppercase tracking-[0.14em] font-semibold text-[#1f513a]">
          Continuar leyendo
        </span>
      </div>

      <h2
        id="blog-related-heading"
        className="text-h2 font-bold font-serif text-[#174532] mb-8"
      >
        Artículos relacionados
      </h2>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
        {articles.map((article) => (
          <BlogArticleCard
            key={article.id}
            article={article}
            categoryName={categoryMap[article.categorySlug]}
            variant="standard"
          />
        ))}
      </div>
    </section>
  );
};

export default BlogRelatedArticles;
