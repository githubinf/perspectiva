import React from 'react';
import Breadcrumbs, { type CrumbItem } from '../Breadcrumbs.tsx';
import type { BlogArticleSummary, BlogCategory } from '../../blog/types.ts';
import { BLOG_URL_BASE } from '../../blog/types.ts';

interface BlogBreadcrumbsProps {
  category?: BlogCategory | null;
  article?: BlogArticleSummary | null;
  pageNumber?: number;
}

const BlogBreadcrumbs: React.FC<BlogBreadcrumbsProps> = ({
  category,
  article,
  pageNumber,
}) => {
  const items: CrumbItem[] = [{ label: 'Blog', href: BLOG_URL_BASE }];

  if (category) {
    items.push({ label: category.name, href: category.path });
  }

  if (article) {
    items.push({ label: article.title });
  } else if (pageNumber && pageNumber > 1) {
    items.push({ label: `Página ${pageNumber}` });
  }

  return <Breadcrumbs items={items} />;
};

export default BlogBreadcrumbs;
