import type { BlogArticle } from '../../types.ts';

const article: BlogArticle = {
  id: 'pilot-estrategia-001',
  slug: 'piloto-arquitectura-de-un-proyecto-digital',
  path: '/blog/articulo/piloto-arquitectura-de-un-proyecto-digital/',
  categoryId: 'cat-estrategia-arquitectura-digital',
  categorySlug: 'estrategia-y-arquitectura-digital',
  title: '[Piloto] Arquitectura básica de un proyecto digital sostenible',
  subtitle: 'Borrador técnico de prueba para validar la categoría Estrategia y arquitectura digital.',
  excerpt:
    'Artículo piloto en estado borrador para comprobar el esquema editorial, la relación de categoría y la carga modular de contenido.',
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
  tags: ['arquitectura digital', 'planificación', 'borrador piloto'],
  featured: false,
  relatedArticleSlugs: [],
  aiAssisted: false,
  seo: {
    title: 'Piloto: arquitectura de un proyecto digital | FG Perspectiva',
    description:
      'Borrador piloto interno para validar la estructura de artículos de la categoría Estrategia y arquitectura digital.',
  },
  content: [
    {
      type: 'paragraph',
      text: 'Este documento es un borrador piloto destinado exclusivamente a validar el núcleo editorial de FG Perspectiva en la Etapa 1.',
    },
    {
      type: 'heading',
      level: 2,
      id: 'estructura-base',
      text: 'Estructura base de un activo digital',
    },
    {
      type: 'paragraph',
      text: 'Antes de incorporar contenido definitivo, la plataforma necesita comprobar cómo se organizan los bloques narrativos, los metadatos SEO y las relaciones entre artículos.',
    },
    {
      type: 'list',
      style: 'unordered',
      items: [
        'Definición clara del propósito y de la audiencia.',
        'Separación entre taxonomía comercial y taxonomía editorial.',
        'Control de estados antes de cualquier publicación pública.',
      ],
    },
    {
      type: 'callout',
      title: 'Nota editorial',
      text: 'Este borrador no debe publicarse ni incluirse en el sitemap hasta que sea sustituido o aprobado explícitamente por un editor humano.',
    },
  ],
};

export default article;
