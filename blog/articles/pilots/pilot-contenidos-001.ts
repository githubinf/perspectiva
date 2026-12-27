import type { BlogArticle } from '../../types.ts';

const article: BlogArticle = {
  id: 'pilot-contenidos-001',
  slug: 'piloto-organizacion-editorial-de-un-blog-tematico',
  path: '/blog/articulo/piloto-organizacion-editorial-de-un-blog-tematico/',
  categoryId: 'cat-contenidos-blogging-seo',
  categorySlug: 'contenidos-blogging-y-seo',
  title: '[Piloto] Organización editorial de un blog temático orientado a SEO',
  subtitle: 'Borrador técnico de prueba para validar la categoría Contenidos, blogging y SEO.',
  excerpt:
    'Artículo piloto en estado borrador para verificar metadatos SEO, jerarquía de encabezados y filtrado estricto de publicaciones.',
  author: {
    id: 'francisco-gonzalez',
    name: 'Francisco González',
    role: 'Editor y autor en FG Perspectiva',
    url: 'https://fgperspectiva.vercel.app/sobre-fg-perspectiva/',
  },
  status: 'draft',
  createdAt: '2026-12-27T00:00:00Z',
  updatedAt: '2026-12-27T00:00:00Z',
  publishedAt: null,
  reviewedAt: null,
  reviewedBy: null,
  readingTimeMinutes: 3,
  tags: ['seo', 'blogging', 'borrador piloto'],
  featured: false,
  relatedArticleSlugs: [],
  aiAssisted: false,
  seo: {
    title: 'Piloto: organización editorial de un blog | FG Perspectiva',
    description:
      'Borrador piloto interno para validar la categoría Contenidos, blogging y SEO dentro del núcleo editorial.',
  },
  content: [
    {
      type: 'paragraph',
      text: 'Borrador de validación para comprobar la separación de categorías y el comportamiento de no indexación de artículos no publicados.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'arquitectura-url',
      text: 'Claridad en URLs y categorías',
    },
    {
      type: 'quote',
      text: 'La coherencia editorial nace de una estructura comprensible tanto para el lector como para los buscadores.',
      attribution: 'Nota técnica interna',
    },
  ],
};

export default article;
