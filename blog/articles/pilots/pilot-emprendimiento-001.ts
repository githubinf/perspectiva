import type { BlogArticle } from '../../types.ts';

const article: BlogArticle = {
  id: 'pilot-emprendimiento-001',
  slug: 'piloto-habitos-de-enfoque-para-proyectos-digitales',
  path: '/blog/articulo/piloto-habitos-de-enfoque-para-proyectos-digitales/',
  categoryId: 'cat-emprendimiento-desarrollo-personal',
  categorySlug: 'emprendimiento-y-desarrollo-personal',
  title: '[Piloto] Hábitos de enfoque para proyectos digitales independientes',
  subtitle: 'Borrador técnico de prueba para validar la categoría Emprendimiento y desarrollo personal.',
  excerpt:
    'Artículo piloto en estado borrador para completar la verificación de las seis categorías editoriales independientes.',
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
  tags: ['emprendimiento', 'enfoque', 'borrador piloto'],
  featured: false,
  relatedArticleSlugs: [],
  aiAssisted: false,
  seo: {
    title: 'Piloto: hábitos de enfoque digital | FG Perspectiva',
    description:
      'Borrador piloto interno para comprobar la estructura editorial de Emprendimiento y desarrollo personal.',
  },
  content: [
    {
      type: 'paragraph',
      text: 'Este borrador piloto completa la cobertura de las seis categorías editoriales definidas para el blog de FG Perspectiva.',
    },
  ],
};

export default article;
