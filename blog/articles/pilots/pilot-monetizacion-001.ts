import type { BlogArticle } from '../../types.ts';

const article: BlogArticle = {
  id: 'pilot-monetizacion-001',
  slug: 'piloto-criterios-para-evaluar-modelos-de-monetizacion',
  path: '/blog/articulo/piloto-criterios-para-evaluar-modelos-de-monetizacion/',
  categoryId: 'cat-modelos-negocio-monetizacion',
  categorySlug: 'modelos-de-negocio-y-monetizacion',
  title: '[Piloto] Criterios para evaluar modelos de monetización digital',
  subtitle: 'Borrador técnico de prueba para validar la categoría Modelos de negocio y monetización.',
  excerpt:
    'Artículo piloto en estado borrador diseñado para validar el repositorio desacoplado y las reglas de validación de artículos.',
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
  readingTimeMinutes: 4,
  tags: ['monetización', 'modelos de negocio', 'borrador piloto'],
  featured: false,
  relatedArticleSlugs: [],
  aiAssisted: false,
  seo: {
    title: 'Piloto: modelos de monetización digital | FG Perspectiva',
    description:
      'Borrador piloto interno para comprobar la estructura editorial de Modelos de negocio y monetización.',
  },
  content: [
    {
      type: 'paragraph',
      text: 'Artículo técnico de prueba ubicado en la categoría Modelos de negocio y monetización, completamente independiente del catálogo comercial de libros.',
    },
  ],
};

export default article;
