import type { TaxonomySupplementEntry } from './types.ts';

/**
 * Suplemento declarativo mínimo para campos que no existen todavía en los
 * archivos fuente del proyecto (primaryTopic, secondaryTopics, keywords en
 * páginas no-blog, architecturalPriority).
 *
 * REGLA: No duplica títulos, rutas ni estados ya presentes en constants.tsx,
 * seo.ts o blog/. Tampoco inventa volúmenes de búsqueda ni relaciones falsas.
 * Solo registra conceptos verificables a partir de las propias páginas.
 */
export const PAGE_SOURCE_FILE_OVERRIDES: Readonly<Record<string, string>> = {
  '/': 'components/views/HomeView.tsx',
  '/biblioteca/': 'components/views/LibraryView.tsx',
  '/sistemas-digitales/': 'components/views/SystemsView.tsx',
  '/sobre-fg-perspectiva/': 'components/views/AboutView.tsx',
  '/contacto/': 'components/views/ContactView.tsx',
  '/aviso-legal/': 'components/views/LegalNoticeView.tsx',
  '/politica-de-privacidad/': 'components/views/PrivacyPolicyView.tsx',
  '/politica-de-cookies/': 'components/views/CookiesPolicyView.tsx',
  '/mapa-del-sitio/': 'components/views/HtmlSitemapView.tsx',
  '/404/': 'components/views/NotFoundView.tsx',
  '/origen/': 'components/views/OriginView.tsx',
  '/iniciacion/': 'components/views/InitiationView.tsx',
  '/ingresos/': 'components/views/IncomeView.tsx',
  '/tecnologia/': 'components/views/TechnologyView.tsx',
  '/crecimiento/': 'components/views/GrowthView.tsx',
  '/mindset/': 'components/views/MindsetView.tsx',
  '/experto-en-plr-premium/': 'components/views/ExpertoPlrPremiumView.tsx',
  '/como-crear-un-blog-optimizado/': 'components/views/HowToCreateOptimizedBlogView.tsx',
  '/mi-blog-y-los-programas-de-afiliados/': 'components/views/MyBlogAffiliateProgramsView.tsx',
  '/guia-completa-de-inbound-marketing/': 'components/views/InboundMarketingGuideView.tsx',
  '/dominando-el-marketing-de-afiliados/': 'components/views/MasteringAffiliateMarketingView.tsx',
  '/marketing-cpa-para-emprendedores/': 'components/views/MarketingCpaEntrepreneursView.tsx',
  '/cpa-marketing-formula-smartlink/': 'components/views/CpaSmartlinkFormulaView.tsx',
  '/dinero-con-clickbank/': 'components/views/DineroConClickbankView.tsx',
  '/tips-de-marketing-para-afiliados/': 'components/views/TipsAffiliateMarketingView.tsx',
  '/como-ganar-dinero-con-chatgpt/': 'components/views/ChatGptDineroView.tsx',
  '/desbloquea-tu-inspiracion-con-chatgpt/': 'components/views/ChatGptInspirationView.tsx',
  '/inteligencia-artificial/': 'components/views/InteligenciaArtificialView.tsx',
  '/el-futuro-del-marketing-ia/': 'components/views/ElFuturoDelMarketingIaView.tsx',
  '/ideas-y-consejos-de-trafico-web/': 'components/views/IdeasTraficoWebView.tsx',
  '/ideas-maestras-de-trafico-web/': 'components/views/IdeasMaestrasTraficoWebView.tsx',
  '/el-poder-del-marketing-de-contenidos/': 'components/views/PoderMarketingContenidosView.tsx',
  '/dominando-el-arte-del-email-marketing/': 'components/views/DominandoEmailMarketingView.tsx',
  '/el-arte-de-atraer-la-abundancia/': 'components/views/AbundanceView.tsx',
  '/el-manual-del-solopreneur-moderno/': 'components/views/SolopreneurManualView.tsx',
  '/el-vendedor-hipnotico/': 'components/views/HypnoticSellerView.tsx',
  '/de-la-pluma-al-dinero/': 'components/views/DeLaPlumaAlDineroView.tsx',
  '/como-crear-ebooks-de-no-ficcion/': 'components/views/ComoCrearEbooksView.tsx',
  '/ebook-en-24-horas/': 'components/views/EbookEn24HorasView.tsx',
  '/blog/': 'components/views/blog/BlogHomeView.tsx',
  '/blog/admin/': 'blog/blogSeo.ts',
};

export const BLOG_ARTICLE_SOURCE_FILES: Readonly<Record<string, string>> = {
  'pilot-estrategia-001': 'blog/articles/pilots/pilot-estrategia-001.ts',
  'pilot-contenidos-001': 'blog/articles/pilots/pilot-contenidos-001.ts',
  'pilot-marketing-001': 'blog/articles/pilots/pilot-marketing-001.ts',
  'pilot-monetizacion-001': 'blog/articles/pilots/pilot-monetizacion-001.ts',
  'pilot-ia-001': 'blog/articles/pilots/pilot-ia-001.ts',
  'pilot-emprendimiento-001': 'blog/articles/pilots/pilot-emprendimiento-001.ts',
  'art-estrategia-001': 'blog/articles/estrategia/art-estrategia-001.ts',
  'art-contenidos-001': 'blog/articles/contenidos/art-contenidos-001.ts',
  'art-marketing-001': 'blog/articles/marketing/art-marketing-001.ts',
  'art-monetizacion-001': 'blog/articles/monetizacion/art-monetizacion-001.ts',
  'art-ia-001': 'blog/articles/ia/art-ia-001.ts',
  'art-emprendimiento-001': 'blog/articles/emprendimiento/art-emprendimiento-001.ts',
};

export const TAXONOMY_SUPPLEMENT: Readonly<Record<string, TaxonomySupplementEntry>> = {
  'page-home': {
    primaryTopic: 'Editorial digital y ecosistemas de conocimiento',
    secondaryTopics: ['libros digitales', 'sistemas digitales', 'blog editorial'],
    architecturalPriority: 'pillar',
  },
  'page-library': {
    primaryTopic: 'Biblioteca de libros digitales',
    secondaryTopics: ['origen', 'iniciación', 'ingresos', 'tecnología', 'crecimiento', 'mindset'],
    architecturalPriority: 'hub',
  },
  'page-systems': {
    primaryTopic: 'Sistemas digitales y arquitectura de proyectos',
    secondaryTopics: ['activos digitales', 'desarrollo de proyectos'],
    architecturalPriority: 'pillar',
  },
  'page-about': {
    primaryTopic: 'Identidad editorial de FG Perspectiva',
    secondaryTopics: ['autoría', 'criterio editorial'],
    architecturalPriority: 'utility',
    notes:
      'Actúa actualmente también como destino de referencia para author.url en los artículos del blog (no existe página separada de autor).',
  },
  'page-contact': {
    primaryTopic: 'Contacto editorial',
    architecturalPriority: 'utility',
  },
  'page-html-sitemap': {
    primaryTopic: 'Índice estructural del sitio',
    architecturalPriority: 'utility',
    notes:
      'Discrepancia documental conocida (pendiente de revisión futura): seo.ts emite "index, follow", sitemap.ts la excluye y prerender.ts la comenta como "noindex, follow". Válida como destino estructural según política confirmada.',
  },
  'route-origen': {
    primaryTopic: 'Creación y transformación de recursos digitales (PLR)',
    architecturalPriority: 'hub',
  },
  'route-iniciacion': {
    primaryTopic: 'Fundamentos de presencia digital y blogging',
    secondaryTopics: ['inbound marketing', 'afiliación inicial'],
    architecturalPriority: 'hub',
  },
  'route-ingresos': {
    primaryTopic: 'Monetización, marketing de afiliados y CPA',
    secondaryTopics: ['Clickbank', 'Smartlink'],
    architecturalPriority: 'hub',
  },
  'route-tecnologia': {
    primaryTopic: 'Inteligencia artificial aplicada y ChatGPT',
    secondaryTopics: ['marketing con IA', 'herramientas digitales'],
    architecturalPriority: 'hub',
  },
  'route-crecimiento': {
    primaryTopic: 'Tráfico web, contenidos y email marketing',
    architecturalPriority: 'hub',
  },
  'route-mindset': {
    primaryTopic: 'Mentalidad emprendedora, escritura y creación de ebooks',
    secondaryTopics: ['solopreneur', 'abundancia', 'ventas'],
    architecturalPriority: 'hub',
  },
  'page-blog-home': {
    primaryTopic: 'Publicación editorial FG Perspectiva',
    secondaryTopics: [
      'estrategia digital',
      'blogging y SEO',
      'marketing y audiencias',
      'modelos de negocio',
      'IA y productividad',
      'emprendimiento',
    ],
    architecturalPriority: 'hub',
  },
  'art-estrategia-001': {
    primaryTopic: 'Diseño de proyectos digitales desde cero',
    secondaryTopics: ['arquitectura digital', 'activos digitales'],
    architecturalPriority: 'pillar',
  },
  'art-contenidos-001': {
    primaryTopic: 'Estrategia de contenidos para un blog desde cero',
    secondaryTopics: ['pilares temáticos', 'intención de búsqueda', 'calendario editorial'],
    architecturalPriority: 'pillar',
  },
  'art-marketing-001': {
    primaryTopic: 'Qué es el marketing digital',
    secondaryTopics: ['medios propios, ganados y pagados', 'captación', 'audiencias'],
    architecturalPriority: 'pillar',
  },
  'art-monetizacion-001': {
    primaryTopic: 'Modelos de negocio online y diferencias estructurales',
    secondaryTopics: ['servicios', 'infoproductos', 'afiliación', 'suscripciones', 'SaaS'],
    architecturalPriority: 'pillar',
  },
};
