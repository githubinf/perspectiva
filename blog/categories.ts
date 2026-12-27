import type { BlogCategory } from './types.ts';

export const BLOG_CATEGORY_PATH_PREFIX = '/blog/categoria/' as const;

export const getBlogCategoryPath = (slug: string): string =>
  `${BLOG_CATEGORY_PATH_PREFIX}${slug}/`;

/**
 * Six independent editorial blog categories for FG Perspectiva.
 * Completely decoupled from the six commercial book routes (FEATURED_BOOKS).
 */
export const BLOG_CATEGORIES: readonly BlogCategory[] = [
  {
    id: 'cat-estrategia-arquitectura-digital',
    slug: 'estrategia-y-arquitectura-digital',
    path: getBlogCategoryPath('estrategia-y-arquitectura-digital'),
    name: 'Estrategia y arquitectura digital',
    description:
      'Principios, criterios de diseño y planificación para estructurar proyectos, ecosistemas web y activos digitales sostenibles.',
    editorialFocus:
      'Organización de proyectos digitales, arquitectura de información, toma de decisiones estratégicas y construcción de activos propios.',
    order: 1,
    seo: {
      title: 'Estrategia y arquitectura digital | Blog FG Perspectiva',
      description:
        'Artículos sobre estrategia digital, arquitectura web y planificación de ecosistemas y activos digitales sostenibles en FG Perspectiva.',
    },
  },
  {
    id: 'cat-contenidos-blogging-seo',
    slug: 'contenidos-blogging-y-seo',
    path: getBlogCategoryPath('contenidos-blogging-y-seo'),
    name: 'Contenidos, blogging y SEO',
    description:
      'Análisis editoriales sobre creación de contenido útil, desarrollo de blogs temáticos, arquitectura SEO y posicionamiento orgánico.',
    editorialFocus:
      'Redacción editorial, intención de búsqueda, SEO técnico y de contenidos, mantenimiento de archivos y autoridad temática.',
    order: 2,
    seo: {
      title: 'Contenidos, blogging y SEO | Blog FG Perspectiva',
      description:
        'Guías y artículos sobre creación de contenidos, blogging profesional, posicionamiento SEO y arquitectura editorial en FG Perspectiva.',
    },
  },
  {
    id: 'cat-marketing-desarrollo-audiencias',
    slug: 'marketing-y-desarrollo-de-audiencias',
    path: getBlogCategoryPath('marketing-y-desarrollo-de-audiencias'),
    name: 'Marketing y desarrollo de audiencias',
    description:
      'Enfoques prácticos y estratégicos para captar atención cualificada, comunicar valor y construir relaciones duraderas con lectores y clientes.',
    editorialFocus:
      'Distribución multicanal, email marketing, comunicación persuasiva ética, retención de lectores y crecimiento orgánico de comunidades.',
    order: 3,
    seo: {
      title: 'Marketing y desarrollo de audiencias | Blog FG Perspectiva',
      description:
        'Artículos sobre marketing digital, captación de lectores, email marketing y desarrollo de audiencias propias en FG Perspectiva.',
    },
  },
  {
    id: 'cat-modelos-negocio-monetizacion',
    slug: 'modelos-de-negocio-y-monetizacion',
    path: getBlogCategoryPath('modelos-de-negocio-y-monetizacion'),
    name: 'Modelos de negocio y monetización',
    description:
      'Estudio de vías de monetización digital, infoproductos, afiliación, economía del conocimiento y diversificación de ingresos online.',
    editorialFocus:
      'Evaluación de modelos de ingresos, productos digitales, afiliación responsable, marketing CPA y sostenibilidad económica.',
    order: 4,
    seo: {
      title: 'Modelos de negocio y monetización | Blog FG Perspectiva',
      description:
        'Explora artículos sobre modelos de negocio online, monetización de proyectos digitales, infoproductos y afiliación en FG Perspectiva.',
    },
  },
  {
    id: 'cat-ia-productividad',
    slug: 'inteligencia-artificial-y-productividad',
    path: getBlogCategoryPath('inteligencia-artificial-y-productividad'),
    name: 'Inteligencia artificial y productividad',
    description:
      'Criterios reales para integrar herramientas de inteligencia artificial y automatización en flujos de trabajo editoriales y digitales.',
    editorialFocus:
      'Aplicación responsable de la IA, flujos de trabajo, revisión humana, sistematización de procesos y productividad enfocada.',
    order: 5,
    seo: {
      title: 'Inteligencia artificial y productividad | Blog FG Perspectiva',
      description:
        'Artículos sobre inteligencia artificial aplicada, automatización práctica y productividad para creadores y proyectos digitales en FG Perspectiva.',
    },
  },
  {
    id: 'cat-emprendimiento-desarrollo-personal',
    slug: 'emprendimiento-y-desarrollo-personal',
    path: getBlogCategoryPath('emprendimiento-y-desarrollo-personal'),
    name: 'Emprendimiento y desarrollo personal',
    description:
      'Reflexiones y marcos de trabajo sobre mentalidad profesional, autonomía del solopreneur, constancia, criterio y gestión de energía.',
    editorialFocus:
      'Trabajo independiente, toma de decisiones, hábitos sostenibles, enfoque creativo y liderazgo de proyectos unipersonales.',
    order: 6,
    seo: {
      title: 'Emprendimiento y desarrollo personal | Blog FG Perspectiva',
      description:
        'Artículos sobre emprendimiento digital, mentalidad del solopreneur, hábitos y desarrollo personal aplicado en FG Perspectiva.',
    },
  },
] as const;

export const BLOG_CATEGORIES_BY_SLUG: Readonly<Record<string, BlogCategory>> =
  Object.fromEntries(BLOG_CATEGORIES.map((category) => [category.slug, category]));

export const BLOG_CATEGORIES_BY_ID: Readonly<Record<string, BlogCategory>> =
  Object.fromEntries(BLOG_CATEGORIES.map((category) => [category.id, category]));

export function isValidBlogCategorySlug(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(BLOG_CATEGORIES_BY_SLUG, slug);
}

export function getBlogCategoryBySlugSync(slug: string): BlogCategory | null {
  return BLOG_CATEGORIES_BY_SLUG[slug] ?? null;
}

export function getBlogCategoryByIdSync(id: string): BlogCategory | null {
  return BLOG_CATEGORIES_BY_ID[id] ?? null;
}
