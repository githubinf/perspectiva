import React from 'react';
import type { BlogArticleSummary } from '../../blog/types.ts';
import BlogArticleCard from './BlogArticleCard.tsx';

interface BlogFeaturedSectionProps {
  articles: BlogArticleSummary[];
  categoryMap?: Record<string, string>;
}

const BlogFeaturedSection: React.FC<BlogFeaturedSectionProps> = ({
  articles,
  categoryMap = {},
}) => {
  if (articles.length === 0) return null;

  const [leadArticle, ...secondaryArticles] = articles;

  return (
    <section aria-labelledby="blog-featured-heading" className="pb-14 border-b border-[#dae7df]">
      <div className="flex items-center gap-3 mb-7">
        <span className="w-7 h-[1px] bg-[#f4b925]" aria-hidden="true" />
        <h2
          id="blog-featured-heading"
          className="text-[12.5px] uppercase tracking-[0.14em] font-sans font-semibold text-[#174532]"
        >
          Destacados editoriales
        </h2>
      </div>

      <BlogArticleCard
        article={leadArticle}
        categoryName={categoryMap[leadArticle.categorySlug]}
        variant="lead"
      />

      {secondaryArticles.length > 0 && (
        <div className="mt-12 pt-10 border-t border-[#dae7df]/75 grid md:grid-cols-2 gap-x-10 gap-y-10">
          {secondaryArticles.slice(0, 2).map((article) => (
            <BlogArticleCard
              key={article.id}
              article={article}
              categoryName={categoryMap[article.categorySlug]}
              variant="standard"
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default BlogFeaturedSection;
