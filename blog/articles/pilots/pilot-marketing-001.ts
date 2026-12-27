import type { BlogArticle } from '../../types.ts';

const article: BlogArticle = {
  id: 'pilot-marketing-001',
  slug: 'piloto-principios-de-desarrollo-de-audiencias',
  path: '/blog/articulo/piloto-principios-de-desarrollo-de-audiencias/',
  categoryId: 'cat-marketing-desarrollo-audiencias',
  categorySlug: 'marketing-y-desarrollo-de-audiencias',
  title: '[Piloto] Principios para construir una audiencia editorial propia',
  subtitle: 'Borrador técnico de prueba para validar la categoría Marketing y desarrollo de audiencias.',
  excerpt:
    'Artículo piloto en estado borrador para probar la búsqueda interna, etiquetas y exclusión del sitemap público.',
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
  tags: ['audiencias', 'marketing digital', 'borrador piloto'],
  featured: false,
  relatedArticleSlugs: [],
  aiAssisted: false,
  seo: {
    title: 'Piloto: desarrollo de audiencias | FG Perspectiva',
    description:
      'Borrador piloto interno para comprobar la estructura editorial de Marketing y desarrollo de audiencias.',
  },
  content: [
    {
      type: 'paragraph',
      text: 'Este texto de prueba permanece en estado borrador (draft) y no es accesible desde rutas públicas ni indexables.',
    },
    {
      type: 'list',
      style: 'ordered',
      items: [
        'Identificar intereses reales del lector.',
        'Mantener continuidad temática en las publicaciones.',
        'Facilitar la navegación entre contenidos relacionados.',
      ],
    },
  ],
};

export default article;
