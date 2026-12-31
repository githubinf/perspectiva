import { isArticlePublished, type BlogArticle, type BlogArticleSummary } from '../types.ts';

/**
 * Lazy loader registry mapping article slugs to independent dynamic imports.
 * Keeps article bodies out of the main application bundle as the catalog grows to 120+ articles.
 */
export const BLOG_ARTICLE_LOADERS: Readonly<Record<string, () => Promise<BlogArticle>>> = {
  'piloto-arquitectura-de-un-proyecto-digital': () =>
    import('./pilots/pilot-estrategia-001.ts').then((m) => m.default),
  'piloto-organizacion-editorial-de-un-blog-tematico': () =>
    import('./pilots/pilot-contenidos-001.ts').then((m) => m.default),
  'piloto-principios-de-desarrollo-de-audiencias': () =>
    import('./pilots/pilot-marketing-001.ts').then((m) => m.default),
  'piloto-criterios-para-evaluar-modelos-de-monetizacion': () =>
    import('./pilots/pilot-monetizacion-001.ts').then((m) => m.default),
  'piloto-flujo-de-revision-humana-con-ia': () =>
    import('./pilots/pilot-ia-001.ts').then((m) => m.default),
  'piloto-habitos-de-enfoque-para-proyectos-digitales': () =>
    import('./pilots/pilot-emprendimiento-001.ts').then((m) => m.default),
  'como-disenar-un-proyecto-digital-desde-cero': () =>
    import('./estrategia/art-estrategia-001.ts').then((m) => m.default),
  'estrategia-de-contenidos-para-un-blog-desde-cero': () =>
    import('./contenidos/art-contenidos-001.ts').then((m) => m.default),
  'que-es-el-marketing-digital': () =>
    import('./marketing/art-marketing-001.ts').then((m) => m.default),
  'modelos-de-negocio-online': () =>
    import('./monetizacion/art-monetizacion-001.ts').then((m) => m.default),
  'que-es-la-inteligencia-artificial-generativa': () =>
    import('./ia/art-ia-001.ts').then((m) => m.default),
  'mentalidad-emprendedora-sin-formulas-de-exito': () =>
    import('./emprendimiento/art-emprendimiento-001.ts').then((m) => m.default),
};

/**
 * Lightweight metadata index for all registered editorial articles (excluding body content).
 * All 6 Stage-1 pilot entries are intentionally `status: 'draft'` with `publishedAt: null`.
 * Public selectors strictly filter with `isArticlePublished()`.
 */
export const BLOG_ARTICLE_INDEX: readonly BlogArticleSummary[] = [
  {
    id: 'pilot-estrategia-001',
    slug: 'piloto-arquitectura-de-un-proyecto-digital',
    path: '/blog/articulo/piloto-arquitectura-de-un-proyecto-digital/',
    categoryId: 'cat-estrategia-arquitectura-digital',
    categorySlug: 'estrategia-y-arquitectura-digital',
    title:
      'Arquitectura básica de un proyecto digital sostenible: piezas, capas y criterios para crecer sin rehacerlo',
    subtitle:
      'Cómo organizar capas, taxonomías, URLs estables y mantenimiento operativo para que un proyecto ya diseñado pueda crecer con orden y sin deuda estructural.',
    excerpt:
      'Un marco práctico en cuatro capas para sostener la arquitectura viva de un proyecto digital: identidad, información, activos y operación, con criterios claros para escalar sin reconstruir la base.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'published',
    createdAt: '2026-12-27T00:00:00Z',
    updatedAt: '2026-12-30T13:35:51Z',
    publishedAt: '2026-12-30T13:35:51Z',
    reviewedAt: '2026-12-30T13:33:05Z',
    reviewedBy: 'fjgjavier@gmail.com',
    readingTimeMinutes: 9,
    tags: [
      'arquitectura digital',
      'arquitectura de la información',
      'sostenibilidad digital',
      'taxonomía editorial',
      'gestión de proyectos',
    ],
    featured: false,
    coverImage: {
      url: '/images/blog/piloto-arquitectura-de-un-proyecto-digital.jpg',
      alt: 'Maqueta arquitectónica minimalista en cuatro capas horizontales de piedra verde bosque, cristal esmerilado salvia, nogal con dos bandejas separadas y alabastro sostenidas por varillas de latón, representando la arquitectura sostenible de un proyecto digital',
      width: 1376,
      height: 768,
      caption: 'Cuatro capas alineadas y separadas: base estable para crecer sin rehacer la estructura.',
    },
    relatedArticleSlugs: ['modelos-de-negocio-online'],
    aiAssisted: true,
    seo: {
      title: 'Arquitectura de un proyecto digital sostenible | FG Perspectiva',
      description:
        'Conoce las cuatro capas, taxonomías, URLs estables y criterios de mantenimiento que sostienen un proyecto digital sin rehacer su base al crecer.',
      ogImage:
        'https://fgperspectiva.vercel.app/images/blog/piloto-arquitectura-de-un-proyecto-digital.jpg',
      ogImageAlt:
        'Maqueta arquitectónica minimalista en cuatro capas sostenidas por varillas de latón representando la arquitectura sostenible de un proyecto digital',
      twitterImage:
        'https://fgperspectiva.vercel.app/images/blog/piloto-arquitectura-de-un-proyecto-digital.jpg',
      twitterImageAlt:
        'Maqueta arquitectónica minimalista en cuatro capas sostenidas por varillas de latón representando la arquitectura sostenible de un proyecto digital',
    },
  },
  {
    id: 'pilot-contenidos-001',
    slug: 'piloto-organizacion-editorial-de-un-blog-tematico',
    path: '/blog/articulo/piloto-organizacion-editorial-de-un-blog-tematico/',
    categoryId: 'cat-contenidos-blogging-seo',
    categorySlug: 'contenidos-blogging-y-seo',
    title:
      'Organización editorial de un blog temático orientado a SEO: taxonomías, clústeres y mantenimiento del archivo',
    subtitle:
      'Cómo ordenar jerarquías, categorías, etiquetas, URLs, enlazado interno y actualizaciones para que un blog en marcha crezca con coherencia y sin canibalización.',
    excerpt:
      'Una guía operativa de blogging y SEO editorial para estructurar clústeres temáticos, separar categorías y etiquetas, evitar solapamientos y gobernar el mantenimiento de un archivo en crecimiento.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'published',
    createdAt: '2026-12-27T00:00:00Z',
    updatedAt: '2026-12-30T13:51:46Z',
    publishedAt: '2026-12-30T13:51:46Z',
    reviewedAt: '2026-12-30T13:49:14Z',
    reviewedBy: 'fjgjavier@gmail.com',
    readingTimeMinutes: 9,
    tags: [
      'organización editorial',
      'blogging',
      'seo',
      'taxonomía editorial',
      'clústeres temáticos',
    ],
    featured: false,
    coverImage: {
      url: '/images/blog/piloto-organizacion-editorial-de-un-blog-tematico.jpg',
      alt: 'Fichero editorial artesanal de madera de nogal con fichas crema y separadores en verde bosque, salvia y latón junto a pequeños bloques ordenados sobre mesa de lino, representando la organización editorial de un blog temático',
      width: 1376,
      height: 768,
      caption: 'Taxonomía, separadores y archivo ordenado: base operativa de un blog temático orientado a SEO.',
    },
    relatedArticleSlugs: ['estrategia-de-contenidos-para-un-blog-desde-cero'],
    aiAssisted: true,
    seo: {
      title: 'Organización editorial de un blog temático | FG Perspectiva',
      description:
        'Aprende a organizar un blog temático orientado a SEO: clústeres, categorías y etiquetas, URLs limpias, enlazado interno y actualización del archivo.',
      ogImage:
        'https://fgperspectiva.vercel.app/images/blog/piloto-organizacion-editorial-de-un-blog-tematico.jpg',
      ogImageAlt:
        'Fichero editorial de nogal con fichas crema y separadores en verde bosque, salvia y latón representando la organización de un blog temático',
      twitterImage:
        'https://fgperspectiva.vercel.app/images/blog/piloto-organizacion-editorial-de-un-blog-tematico.jpg',
      twitterImageAlt:
        'Fichero editorial de nogal con fichas crema y separadores en verde bosque, salvia y latón representando la organización de un blog temático',
    },
  },
  {
    id: 'pilot-marketing-001',
    slug: 'piloto-principios-de-desarrollo-de-audiencias',
    path: '/blog/articulo/piloto-principios-de-desarrollo-de-audiencias/',
    categoryId: 'cat-marketing-desarrollo-audiencias',
    categorySlug: 'marketing-y-desarrollo-de-audiencias',
    title:
      'Principios para construir una audiencia editorial propia: confianza, continuidad y relación directa',
    subtitle:
      'Por qué los seguidores en plataformas ajenas no sustituyen a una comunidad de lectores recurrentes y qué criterios sostienen una relación editorial duradera.',
    excerpt:
      'Una guía práctica sobre cómo pasar de visitas ocasionales a una audiencia editorial propia mediante intereses reales, continuidad temática, rutas claras de lectura y suscripción directa con permiso.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'published',
    createdAt: '2026-12-27T00:00:00Z',
    updatedAt: '2026-12-31T11:44:03Z',
    publishedAt: '2026-12-31T11:44:03Z',
    reviewedAt: '2026-12-31T11:42:08Z',
    reviewedBy: 'fjgjavier@gmail.com',
    readingTimeMinutes: 8,
    tags: [
      'audiencia editorial propia',
      'desarrollo de audiencias',
      'marketing digital',
      'fidelización de lectores',
      'boletín editorial',
    ],
    featured: false,
    coverImage: {
      url: '/images/blog/piloto-principios-de-desarrollo-de-audiencias.jpg',
      alt: 'Bandeja cerámica en verde bosque mate con sobres crema sellados con lacre salvia liso y cuenco de nogal con esferas y abrecartas de latón sobre mesa de travertino, representando una audiencia editorial propia y la relación directa con el lector',
      width: 1376,
      height: 768,
      caption: 'Relación directa, permiso y continuidad: base de una audiencia editorial propia.',
    },
    relatedArticleSlugs: ['que-es-el-marketing-digital'],
    aiAssisted: true,
    seo: {
      title: 'Audiencia editorial propia: principios clave | FG Perspectiva',
      description:
        'Aprende los principios para construir una audiencia editorial propia: confianza, continuidad temática, navegación clara y suscripción directa.',
      ogImage:
        'https://fgperspectiva.vercel.app/images/blog/piloto-principios-de-desarrollo-de-audiencias.jpg',
      ogImageAlt:
        'Bandeja cerámica verde bosque con sobres crema sellados en lacre salvia y cuenco de nogal con abrecartas de latón representando una audiencia editorial propia',
      twitterImage:
        'https://fgperspectiva.vercel.app/images/blog/piloto-principios-de-desarrollo-de-audiencias.jpg',
      twitterImageAlt:
        'Bandeja cerámica verde bosque con sobres crema sellados en lacre salvia y cuenco de nogal con abrecartas de latón representando una audiencia editorial propia',
    },
  },
  {
    id: 'pilot-monetizacion-001',
    slug: 'piloto-criterios-para-evaluar-modelos-de-monetizacion',
    path: '/blog/articulo/piloto-criterios-para-evaluar-modelos-de-monetizacion/',
    categoryId: 'cat-modelos-negocio-monetizacion',
    categorySlug: 'modelos-de-negocio-y-monetizacion',
    title:
      'Criterios para evaluar modelos de monetización digital: marco práctico de análisis',
    subtitle:
      'Una guía para auditar margen real, esfuerzo previo, dependencia externa y capacidad de validación antes de comprometer meses de trabajo en una vía de ingresos.',
    excerpt:
      'Marco práctico de ocho criterios y una matriz ponderada ilustrativa para evaluar la viabilidad real de un modelo de monetización digital antes de invertir tiempo o presupuesto.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'published',
    createdAt: '2026-12-27T00:00:00Z',
    updatedAt: '2026-12-31T12:07:40Z',
    publishedAt: '2026-12-31T12:07:40Z',
    reviewedAt: '2026-12-31T12:06:02Z',
    reviewedBy: 'fjgjavier@gmail.com',
    readingTimeMinutes: 9,
    tags: [
      'monetización digital',
      'evaluación de modelos de negocio',
      'margen neto',
      'viabilidad económica',
      'economía unitaria',
      'riesgo de plataforma',
    ],
    featured: false,
    coverImage: {
      url: '/images/blog/piloto-criterios-para-evaluar-modelos-de-monetizacion.jpg',
      alt: 'Bandeja cerámica en verde bosque mate dividida en compartimentos con bloques de nogal, piedra travertino y cerámica salvia de distintas alturas junto a un calibrador y tres pesas de latón satinado sobre mesa de roble claro, representando la evaluación ponderada de modelos de monetización digital',
      width: 1376,
      height: 768,
      caption: 'Ponderación, margen neto y criterio objetivo antes de comprometer recursos.',
    },
    relatedArticleSlugs: ['como-disenar-un-proyecto-digital-desde-cero'],
    aiAssisted: true,
    seo: {
      title: 'Criterios para evaluar monetización digital | FG Perspectiva',
      description:
        'Aprende qué criterios aplicar para evaluar modelos de monetización digital: margen neto, coste marginal, retención, dependencia externa y validación ligera.',
      ogImage:
        'https://fgperspectiva.vercel.app/images/blog/piloto-criterios-para-evaluar-modelos-de-monetizacion.jpg',
      ogImageAlt:
        'Bandeja cerámica verde bosque con bloques de nogal, travertino y salvia junto a un calibrador y pesas de latón representando la evaluación de monetización digital',
      twitterImage:
        'https://fgperspectiva.vercel.app/images/blog/piloto-criterios-para-evaluar-modelos-de-monetizacion.jpg',
      twitterImageAlt:
        'Bandeja cerámica verde bosque con bloques de nogal, travertino y salvia junto a un calibrador y pesas de latón representando la evaluación de monetización digital',
    },
  },
  {
    id: 'pilot-ia-001',
    slug: 'piloto-flujo-de-revision-humana-con-ia',
    path: '/blog/articulo/piloto-flujo-de-revision-humana-con-ia/',
    categoryId: 'cat-ia-productividad',
    categorySlug: 'inteligencia-artificial-y-productividad',
    title:
      'Flujo de revisión humana para borradores asistidos con IA: protocolo de control y calidad',
    subtitle:
      'Un procedimiento operativo en cuatro compuertas para verificar datos, evitar el sesgo de automatización y mantener trazabilidad editorial antes de publicar cualquier texto asistido.',
    excerpt:
      'Protocolo práctico de revisión humana para borradores asistidos con IA: cuatro compuertas de control, criterios de rechazo, lista de verificación y gestión ordenada de estados editoriales.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'published',
    createdAt: '2026-12-27T00:00:00Z',
    updatedAt: '2026-12-31T12:19:02Z',
    publishedAt: '2026-12-31T12:19:02Z',
    reviewedAt: '2026-12-31T12:17:35Z',
    reviewedBy: 'fjgjavier@gmail.com',
    readingTimeMinutes: 9,
    tags: [
      'revisión humana',
      'inteligencia artificial',
      'productividad con IA',
      'flujos de trabajo',
      'control editorial',
      'verificación factual',
    ],
    featured: false,
    coverImage: {
      url: '/images/blog/piloto-flujo-de-revision-humana-con-ia.jpg',
      alt: 'Cuatro losetas de piedra travertino marfil separadas por divisores de nogal sobre mesa de roble claro, acompañadas por una lupa de latón satinado, un bolígrafo metálico sobre reposapiés de nogal, un cilindro verde bosque mate y una ficha cerámica salvia, representando cuatro compuertas de revisión humana para borradores asistidos con IA',
      width: 1376,
      height: 768,
      caption: 'Cuatro compuertas de inspección, edición y aprobación humana antes de publicar.',
    },
    relatedArticleSlugs: ['estrategia-de-contenidos-para-un-blog-desde-cero'],
    aiAssisted: true,
    seo: {
      title: 'Revisión humana para borradores con IA | FG Perspectiva',
      description:
        'Aplica un flujo de revisión humana en cuatro compuertas para borradores asistidos con IA: verificación factual, criterios de rechazo y trazabilidad.',
      ogImage:
        'https://fgperspectiva.vercel.app/images/blog/piloto-flujo-de-revision-humana-con-ia.jpg',
      ogImageAlt:
        'Cuatro losetas de travertino con divisores de nogal, lupa de latón y sello verde bosque representando cuatro compuertas de revisión humana para IA',
      twitterImage:
        'https://fgperspectiva.vercel.app/images/blog/piloto-flujo-de-revision-humana-con-ia.jpg',
      twitterImageAlt:
        'Cuatro losetas de travertino con divisores de nogal, lupa de latón y sello verde bosque representando cuatro compuertas de revisión humana para IA',
    },
  },
  {
    id: 'pilot-emprendimiento-001',
    slug: 'piloto-habitos-de-enfoque-para-proyectos-digitales',
    path: '/blog/articulo/piloto-habitos-de-enfoque-para-proyectos-digitales/',
    categoryId: 'cat-emprendimiento-desarrollo-personal',
    categorySlug: 'emprendimiento-y-desarrollo-personal',
    title:
      'Hábitos de enfoque para proyectos digitales independientes: cómo proteger la atención y la energía',
    subtitle:
      'Más allá de las rutinas rígidas de productividad, avanzar en solitario exige reducir el cambio de contexto, acotar frentes abiertos y sostener bloques de concentración real.',
    excerpt:
      'Guía práctica de hábitos de enfoque para emprendedores independientes basada en evidencia sobre residuo de atención, costes de multitarea e interrupciones digitales.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'published',
    createdAt: '2026-12-27T00:00:00Z',
    updatedAt: '2026-12-31T12:34:05Z',
    publishedAt: '2026-12-31T12:34:05Z',
    reviewedAt: '2026-12-31T12:30:55Z',
    reviewedBy: 'fjgjavier@gmail.com',
    readingTimeMinutes: 9,
    tags: [
      'hábitos de enfoque',
      'gestión de la atención',
      'emprendimiento independiente',
      'solopreneur',
      'trabajo profundo',
      'desarrollo personal',
    ],
    featured: false,
    coverImage: {
      url: '/images/blog/piloto-habitos-de-enfoque-para-proyectos-digitales.jpg',
      alt: 'Cuaderno de lino salvia cerrado con lápiz de nogal, reloj de arena de latón satinado y cubo verde bosque mate sobre mesa de roble claro bajo luz matinal, separados por una franja de travertino de tres pequeños guijarros desenfocados al fondo, representando hábitos de enfoque y protección de la atención',
      width: 1376,
      height: 768,
      caption: 'Proteger un único bloque de atención real dejando las distracciones fuera del espacio de trabajo.',
    },
    relatedArticleSlugs: ['como-disenar-un-proyecto-digital-desde-cero'],
    aiAssisted: true,
    seo: {
      title: 'Hábitos de enfoque para proyectos digitales | FG Perspectiva',
      description:
        'Aprende hábitos de enfoque sostenibles para proyectos digitales independientes: reduce el residuo de atención, limita frentes abiertos y protege tu energía.',
      ogImage:
        'https://fgperspectiva.vercel.app/images/blog/piloto-habitos-de-enfoque-para-proyectos-digitales.jpg',
      ogImageAlt:
        'Cuaderno de lino salvia, lápiz de nogal, reloj de arena de latón y cubo verde bosque separados de distracciones por una franja de travertino',
      twitterImage:
        'https://fgperspectiva.vercel.app/images/blog/piloto-habitos-de-enfoque-para-proyectos-digitales.jpg',
      twitterImageAlt:
        'Cuaderno de lino salvia, lápiz de nogal, reloj de arena de latón y cubo verde bosque separados de distracciones por una franja de travertino',
    },
  },
  {
    id: 'art-estrategia-001',
    slug: 'como-disenar-un-proyecto-digital-desde-cero',
    path: '/blog/articulo/como-disenar-un-proyecto-digital-desde-cero/',
    categoryId: 'cat-estrategia-arquitectura-digital',
    categorySlug: 'estrategia-y-arquitectura-digital',
    title: 'Cómo diseñar un proyecto digital desde cero: de la idea a una estructura viable',
    subtitle:
      'Antes de elegir dominio, herramientas o calendario de publicación, conviene responder cinco decisiones que convierten una intuición en un activo operable.',
    excerpt:
      'Un marco en cinco decisiones para transformar una idea amplia en una estructura digital coherente, operable y preparada para crecer sin dispersión.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'published',
    createdAt: '2026-12-27T21:09:05Z',
    updatedAt: '2026-12-27T21:17:53Z',
    publishedAt: '2026-12-27T21:17:53Z',
    reviewedAt: '2026-12-27T21:17:53Z',
    reviewedBy: 'Editor FG Perspectiva',
    readingTimeMinutes: 8,
    tags: [
      'estrategia digital',
      'diseño de proyectos digitales',
      'arquitectura digital',
      'planificación',
      'activos digitales',
    ],
    featured: false,
    coverImage: {
      url: '/images/blog/como-disenar-un-proyecto-digital-desde-cero.jpg',
      alt: 'Composición arquitectónica minimalista con bloques modulares en verde bosque y madera conectados por varillas de latón sobre planos translúcidos, representando cómo estructurar un proyecto digital desde cero',
      width: 1376,
      height: 768,
      caption: 'De piezas sueltas a una estructura conectada: diseño por capas de un proyecto digital.',
    },
    relatedArticleSlugs: ['que-es-el-marketing-digital'],
    aiAssisted: true,
    seo: {
      title: 'Cómo diseñar un proyecto digital desde cero | FG Perspectiva',
      description:
        'Aprende a diseñar un proyecto digital desde cero con un marco práctico en capas: problema, activo central, audiencia y arquitectura mínima viable.',
      ogImage:
        'https://fgperspectiva.vercel.app/images/blog/como-disenar-un-proyecto-digital-desde-cero.jpg',
      ogImageAlt:
        'Estructura modular de bloques conectados sobre planos arquitectónicos representando el diseño de un proyecto digital',
      twitterImage:
        'https://fgperspectiva.vercel.app/images/blog/como-disenar-un-proyecto-digital-desde-cero.jpg',
      twitterImageAlt:
        'Estructura modular de bloques conectados sobre planos arquitectónicos representando el diseño de un proyecto digital',
    },
  },
  {
    id: 'art-contenidos-001',
    slug: 'estrategia-de-contenidos-para-un-blog-desde-cero',
    path: '/blog/articulo/estrategia-de-contenidos-para-un-blog-desde-cero/',
    categoryId: 'cat-contenidos-blogging-seo',
    categorySlug: 'contenidos-blogging-y-seo',
    title: 'Cómo crear una estrategia de contenidos para un blog desde cero: guía práctica y editorial',
    subtitle:
      'Organiza pilares temáticos, intención de búsqueda y ritmo de publicación para convertir artículos sueltos en un archivo útil y coherente.',
    excerpt:
      'Un método paso a paso para definir qué publicar en un blog nuevo, estructurar temas sin solapamientos y sostener un calendario realista con criterio editorial y SEO.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'published',
    createdAt: '2026-12-27T21:25:45Z',
    updatedAt: '2026-12-27T21:31:42Z',
    publishedAt: '2026-12-27T21:31:42Z',
    reviewedAt: '2026-12-27T21:31:42Z',
    reviewedBy: 'Editor FG Perspectiva',
    readingTimeMinutes: 9,
    tags: [
      'estrategia de contenidos',
      'blogging',
      'seo',
      'plan editorial',
      'calendario editorial',
    ],
    featured: false,
    coverImage: {
      url: '/images/blog/estrategia-de-contenidos-para-un-blog-desde-cero.jpg',
      alt: 'Tres carpetas encuadernadas en verde bosque, salvia y nogal conectadas mediante hilos de lino y alfileres de latón a tarjetas de archivo sobre mesa de lino claro, representando los pilares de una estrategia de contenidos para un blog',
      width: 1376,
      height: 768,
      caption: 'Pilares temáticos conectados a piezas de apoyo: base de una estrategia editorial ordenada.',
    },
    relatedArticleSlugs: ['como-disenar-un-proyecto-digital-desde-cero'],
    aiAssisted: true,
    seo: {
      title: 'Estrategia de contenidos para un blog desde cero | FG Perspectiva',
      description:
        'Aprende a crear una estrategia de contenidos para un blog desde cero: pilares temáticos, intención de búsqueda, calendario realista y control de calidad.',
      ogImage:
        'https://fgperspectiva.vercel.app/images/blog/estrategia-de-contenidos-para-un-blog-desde-cero.jpg',
      ogImageAlt:
        'Tres pilares editoriales en verde bosque, salvia y nogal conectados con tarjetas de contenido sobre mesa de lino',
      twitterImage:
        'https://fgperspectiva.vercel.app/images/blog/estrategia-de-contenidos-para-un-blog-desde-cero.jpg',
      twitterImageAlt:
        'Tres pilares editoriales en verde bosque, salvia y nogal conectados con tarjetas de contenido sobre mesa de lino',
    },
  },
  {
    id: 'art-marketing-001',
    slug: 'que-es-el-marketing-digital',
    path: '/blog/articulo/que-es-el-marketing-digital/',
    categoryId: 'cat-marketing-desarrollo-audiencias',
    categorySlug: 'marketing-y-desarrollo-de-audiencias',
    title: 'Qué es el marketing digital y cómo funciona dentro de un proyecto online',
    subtitle:
      'Más allá de las redes sociales y la publicidad, es el sistema que conecta un activo propio con las personas adecuadas y sostiene una relación a lo largo del tiempo.',
    excerpt:
      'Una guía práctica para entender el marketing digital como sistema: sus cuatro funciones, el equilibrio entre medios propios, ganados y pagados, y cómo empezar con orden.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'published',
    createdAt: '2026-12-27T21:40:54Z',
    updatedAt: '2026-12-27T21:47:12Z',
    publishedAt: '2026-12-27T21:47:12Z',
    reviewedAt: '2026-12-27T21:47:12Z',
    reviewedBy: 'Editor FG Perspectiva',
    readingTimeMinutes: 8,
    tags: [
      'marketing digital',
      'desarrollo de audiencias',
      'canales digitales',
      'medios propios',
      'captación',
    ],
    featured: false,
    coverImage: {
      url: '/images/blog/que-es-el-marketing-digital.jpg',
      alt: 'Tres canales curvos en color salvia y marfil con esferas de latón y nogal convergiendo hacia un cuenco central de cerámica verde bosque sobre mesa de piedra travertino, representando cómo los medios propios, ganados y pagados alimentan un proyecto digital',
      width: 1376,
      height: 768,
      caption: 'Canales distintos que convergen hacia un activo propio y una relación duradera.',
    },
    relatedArticleSlugs: [
      'como-disenar-un-proyecto-digital-desde-cero',
      'estrategia-de-contenidos-para-un-blog-desde-cero',
    ],
    aiAssisted: true,
    seo: {
      title: 'Qué es el marketing digital y cómo funciona | FG Perspectiva',
      description:
        'Comprende qué es el marketing digital, sus cuatro funciones clave, la diferencia entre medios propios, ganados y pagados, y cómo aplicarlo en un proyecto online.',
      ogImage:
        'https://fgperspectiva.vercel.app/images/blog/que-es-el-marketing-digital.jpg',
      ogImageAlt:
        'Tres vías en tono salvia y marfil convergiendo en un recipiente central verde bosque representando el ecosistema del marketing digital',
      twitterImage:
        'https://fgperspectiva.vercel.app/images/blog/que-es-el-marketing-digital.jpg',
      twitterImageAlt:
        'Tres vías en tono salvia y marfil convergiendo en un recipiente central verde bosque representando el ecosistema del marketing digital',
    },
  },
  {
    id: 'art-monetizacion-001',
    slug: 'modelos-de-negocio-online',
    path: '/blog/articulo/modelos-de-negocio-online/',
    categoryId: 'cat-modelos-negocio-monetizacion',
    categorySlug: 'modelos-de-negocio-y-monetizacion',
    title: 'Qué modelos de negocio online existen y cómo funcionan sus principales diferencias',
    subtitle:
      'Más allá de las listas rápidas de ideas para monetizar, elegir un modelo supone decidir qué valor entregas, cómo entra el ingreso y cuánto control conservas sobre el proyecto.',
    excerpt:
      'Mapa práctico de los siete principales modelos de negocio online comparados según margen, escalabilidad, audiencia necesaria y nivel de autonomía operativa.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'published',
    createdAt: '2026-12-29T11:24:50Z',
    updatedAt: '2026-12-29T11:36:28Z',
    publishedAt: '2026-12-29T11:36:28Z',
    reviewedAt: '2026-12-29T11:36:28Z',
    reviewedBy: 'Editor FG Perspectiva',
    readingTimeMinutes: 9,
    tags: [
      'modelos de negocio online',
      'monetización digital',
      'infoproductos',
      'afiliación',
      'ingresos recurrentes',
    ],
    featured: false,
    coverImage: {
      url: '/images/blog/modelos-de-negocio-online.jpg',
      alt: 'Balanza minimalista de latón satinado sobre cilindro de nogal equilibrando un bloque verde bosque frente a discos de cerámica salvia y un cilindro de latón sobre roble claro, representando la comparación y las contrapartidas entre distintos modelos de negocio online',
      width: 1376,
      height: 768,
      caption: 'Equilibrio entre valor entregado, recurrencia, margen y autonomía en cada modelo digital.',
    },
    relatedArticleSlugs: [
      'como-disenar-un-proyecto-digital-desde-cero',
      'que-es-el-marketing-digital',
    ],
    aiAssisted: true,
    seo: {
      title: 'Modelos de negocio online: tipos y diferencias | FG Perspectiva',
      description:
        'Conoce los principales modelos de negocio online, sus diferencias de margen, escalabilidad y autonomía, y cómo elegir uno realista para tu proyecto digital.',
      ogImage:
        'https://fgperspectiva.vercel.app/images/blog/modelos-de-negocio-online.jpg',
      ogImageAlt:
        'Balanza arquitectónica de latón y nogal equilibrando formas en verde bosque y salvia representando modelos de negocio online',
      twitterImage:
        'https://fgperspectiva.vercel.app/images/blog/modelos-de-negocio-online.jpg',
      twitterImageAlt:
        'Balanza arquitectónica de latón y nogal equilibrando formas en verde bosque y salvia representando modelos de negocio online',
    },
  },
  {
    id: 'art-ia-001',
    slug: 'que-es-la-inteligencia-artificial-generativa',
    path: '/blog/articulo/que-es-la-inteligencia-artificial-generativa/',
    categoryId: 'cat-ia-productividad',
    categorySlug: 'inteligencia-artificial-y-productividad',
    title: 'Qué es la inteligencia artificial generativa y cómo está transformando el trabajo digital',
    subtitle:
      'Una guía clara para entender qué hay detrás de los modelos generativos, dónde aportan valor real en los flujos de trabajo y por qué el criterio humano sigue marcando la diferencia.',
    excerpt:
      'Explicación accesible y rigurosa sobre qué es la inteligencia artificial generativa, cómo funciona, sus usos en el trabajo digital, sus límites y un flujo de revisión humana en cuatro pasos.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'published',
    createdAt: '2026-12-30T11:51:41.500Z',
    updatedAt: '2026-12-30T12:02:00.000Z',
    publishedAt: '2026-12-30T11:58:12.759Z',
    reviewedAt: '2026-12-30T11:56:33.888Z',
    reviewedBy: 'fjgjavier@gmail.com',
    readingTimeMinutes: 8,
    tags: [
      'inteligencia artificial generativa',
      'IA generativa',
      'trabajo digital',
      'productividad con IA',
      'flujos de trabajo',
      'revisión humana',
    ],
    featured: false,
    coverImage: {
      url: '/images/blog/que-es-la-inteligencia-artificial-generativa.jpg',
      alt: 'Composición arquitectónica minimalista con un prisma de vidrio esmerilado y varillas de latón sobre una base de nogal junto a un cubo verde bosque, discos de cerámica salvia y losetas de piedra marfil sobre mesa de roble claro, representando la síntesis generativa ordenada con criterio humano',
      width: 1376,
      height: 768,
      caption: 'De patrones generados a una estructura ordenada: síntesis asistida y criterio humano en el trabajo digital.',
    },
    relatedArticleSlugs: [
      'como-disenar-un-proyecto-digital-desde-cero',
      'estrategia-de-contenidos-para-un-blog-desde-cero',
    ],
    aiAssisted: true,
    seo: {
      title: 'Qué es la IA generativa y su impacto digital | FG Perspectiva',
      description:
        'Descubre qué es la inteligencia artificial generativa, cómo funciona en términos claros, sus usos en el trabajo digital y por qué exige revisión humana.',
      ogImage:
        'https://fgperspectiva.vercel.app/images/blog/que-es-la-inteligencia-artificial-generativa.jpg',
      ogImageAlt:
        'Prisma de vidrio esmerilado, latón y piezas geométricas en verde bosque, salvia y marfil sobre base de nogal representando la inteligencia artificial generativa',
      twitterImage:
        'https://fgperspectiva.vercel.app/images/blog/que-es-la-inteligencia-artificial-generativa.jpg',
      twitterImageAlt:
        'Prisma de vidrio esmerilado, latón y piezas geométricas en verde bosque, salvia y marfil sobre base de nogal representando la inteligencia artificial generativa',
    },
  },
  {
    id: 'art-emprendimiento-001',
    slug: 'mentalidad-emprendedora-sin-formulas-de-exito',
    path: '/blog/articulo/mentalidad-emprendedora-sin-formulas-de-exito/',
    categoryId: 'cat-emprendimiento-desarrollo-personal',
    categorySlug: 'emprendimiento-y-desarrollo-personal',
    title: 'Cómo desarrollar una mentalidad emprendedora sin depender de fórmulas de éxito',
    subtitle:
      'Más allá de las rutinas virales y las promesas rápidas, emprender con solidez consiste en cultivar criterio propio, calibrar el riesgo y avanzar con hábitos que puedas sostener en el tiempo.',
    excerpt:
      'Análisis práctico sobre qué sostiene una mentalidad emprendedora realista —apoyado en los marcos EntreComp y de efectuación— para tomar mejores decisiones sin caer en recetas universales.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'published',
    createdAt: '2026-12-30T12:14:00.000Z',
    updatedAt: '2026-12-30T12:18:02.887Z',
    publishedAt: '2026-12-30T12:18:02.887Z',
    reviewedAt: '2026-12-30T12:16:00.034Z',
    reviewedBy: 'fjgjavier@gmail.com',
    readingTimeMinutes: 9,
    tags: [
      'mentalidad emprendedora',
      'pensamiento emprendedor',
      'desarrollo personal para emprendedores',
      'solopreneur',
      'toma de decisiones',
      'hábitos sostenibles',
      'autonomía profesional',
    ],
    featured: false,
    coverImage: {
      url: '/images/blog/mentalidad-emprendedora-sin-formulas-de-exito.jpg',
      alt: 'Composición minimalista sobre mesa de roble claro con un canto de travertino, una cuña de nogal y bloques progresivos de piedra marfil, cerámica salvia y piedra verde bosque alineados junto a una varilla vertical de latón satinado, representando una mentalidad emprendedora construida con criterio propio',
      width: 1376,
      height: 768,
      caption: 'Partir de los medios disponibles y avanzar con pasos deliberados frente a las recetas universales.',
    },
    relatedArticleSlugs: [
      'como-disenar-un-proyecto-digital-desde-cero',
      'modelos-de-negocio-online',
    ],
    aiAssisted: true,
    seo: {
      title: 'Mentalidad emprendedora sin fórmulas de éxito | FG Perspectiva',
      description:
        'Descubre qué sostiene una mentalidad emprendedora realista, por qué fallan las recetas universales y cómo cultivar criterio y hábitos sostenibles.',
      ogImage:
        'https://fgperspectiva.vercel.app/images/blog/mentalidad-emprendedora-sin-formulas-de-exito.jpg',
      ogImageAlt:
        'Bloques arquitectónicos en nogal, marfil, salvia y verde bosque junto a una varilla de latón representando la mentalidad emprendedora',
      twitterImage:
        'https://fgperspectiva.vercel.app/images/blog/mentalidad-emprendedora-sin-formulas-de-exito.jpg',
      twitterImageAlt:
        'Bloques arquitectónicos en nogal, marfil, salvia y verde bosque junto a una varilla de latón representando la mentalidad emprendedora',
    },
  },
];

export const BLOG_INDEX_BY_SLUG: Readonly<Record<string, BlogArticleSummary>> =
  Object.fromEntries(BLOG_ARTICLE_INDEX.map((entry) => [entry.slug, entry]));

/**
 * Returns strictly published article summaries, sorted newest publishedAt first.
 */
export function getPublishedArticleSummariesSync(): BlogArticleSummary[] {
  return BLOG_ARTICLE_INDEX.filter(isArticlePublished).sort((a, b) => {
    const tA = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const tB = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    return tB - tA;
  });
}

export function getPublishedArticleSummaryBySlugSync(slug: string): BlogArticleSummary | null {
  const summary = BLOG_INDEX_BY_SLUG[slug];
  return summary && isArticlePublished(summary) ? summary : null;
}

export function getPublishedCategoryCountsSync(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const summary of getPublishedArticleSummariesSync()) {
    counts[summary.categorySlug] = (counts[summary.categorySlug] || 0) + 1;
  }
  return counts;
}
