import React from 'react';
import type { BlogArticleSummary } from '../../blog/types.ts';
import BlogArticleCard from './BlogArticleCard.tsx';
import BlogEmptyState from './BlogEmptyState.tsx';

interface BlogArticleListProps {
  articles: BlogArticleSummary[];
  categoryMap?: Record<string, string>;
  layout?: 'grid' | 'list';
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  emptyActionHref?: string;
}

const BlogArticleList: React.FC<BlogArticleListProps> = ({
  articles,
  categoryMap = {},
  layout = 'grid',
  isLoading = false,
  emptyTitle = 'No hay artículos publicados todavía',
  emptyDescription = 'Esta sección editorial está preparada para incorporar publicaciones aprobadas. Mientras tanto, puedes explorar la organización temática de las seis categorías del blog.',
  emptyActionLabel,
  emptyActionHref,
}) => {
  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label="Cargando artículos"
        className={
          layout === 'grid'
            ? 'grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12'
            : 'divide-y divide-[#dae7df]/80'
        }
      >
        {[0, 1, 2].map((idx) => (
          <div key={idx} className={layout === 'grid' ? 'space-y-3' : 'py-6 space-y-2.5'}>
            {layout === 'grid' && (
              <div className="aspect-[16/10] w-full bg-[#dae7df]/30 rounded-sm animate-pulse" />
            )}
            <div className="h-3.5 w-36 bg-[#dae7df]/45 rounded-xs animate-pulse" />
            <div className="h-6 w-4/5 bg-[#dae7df]/45 rounded-xs animate-pulse" />
            <div className="h-4 w-full bg-[#dae7df]/30 rounded-xs animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  if (articles.length === 0) {
    return (
      <BlogEmptyState
        eyebrow="Archivo editorial"
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={emptyActionLabel}
        actionHref={emptyActionHref}
      />
    );
  }

  if (layout === 'list') {
    return (
      <div>
        {articles.map((article) => (
          <BlogArticleCard
            key={article.id}
            article={article}
            categoryName={categoryMap[article.categorySlug]}
            variant="compact"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
      {articles.map((article) => (
        <BlogArticleCard
          key={article.id}
          article={article}
          categoryName={categoryMap[article.categorySlug]}
          variant="standard"
        />
      ))}
    </div>
  );
};

export default BlogArticleList;
