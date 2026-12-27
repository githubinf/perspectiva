import type { BlogArticle } from '../../types.ts';

const article: BlogArticle = {
  id: 'pilot-ia-001',
  slug: 'piloto-flujo-de-revision-humana-con-ia',
  path: '/blog/articulo/piloto-flujo-de-revision-humana-con-ia/',
  categoryId: 'cat-ia-productividad',
  categorySlug: 'inteligencia-artificial-y-productividad',
  title: '[Piloto] Flujo de revisión humana para borradores asistidos con IA',
  subtitle: 'Borrador técnico de prueba para validar la categoría Inteligencia artificial y productividad.',
  excerpt:
    'Artículo piloto en estado borrador que verifica el bloqueo de publicación automática para contenidos marcados con asistencia de IA.',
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
  tags: ['inteligencia artificial', 'productividad', 'borrador piloto'],
  featured: false,
  relatedArticleSlugs: [],
  aiAssisted: true,
  seo: {
    title: 'Piloto: revisión humana de borradores IA | FG Perspectiva',
    description:
      'Borrador piloto interno para comprobar la guardia de revisión humana en artículos con asistencia de inteligencia artificial.',
  },
  content: [
    {
      type: 'paragraph',
      text: 'Todo borrador asistido con inteligencia artificial se almacena inicialmente como draft y exige revisión humana registrada antes de poder pasar a published.',
    },
  ],
};

export default article;
