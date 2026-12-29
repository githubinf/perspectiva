import { FEATURED_BOOKS, HTML_SITEMAP_PATH, LEGAL_PATHS, NAV_ITEMS } from '../constants.tsx';
import { BLOG_CATEGORIES } from '../blog/categories.ts';
import { BLOG_ARTICLE_INDEX } from '../blog/articles/index.ts';
import { isArticlePublished } from '../blog/types.ts';
import {
  buildSiteInventory,
  getInventoryNodeByPath,
  normalizeInventoryPath,
} from './siteInventory.ts';
import {
  INTERNAL_LINKING_POLICY,
  type GlobalNavLinkEntry,
  type InternalLinkEdge,
  type InternalLinkPlacement,
  type InternalLinkRelationType,
  type InternalLinkStatus,
  type LinkRegistryResult,
  type LinkRegistryValidationIssue,
  type LinkRegistryValidationResult,
  type SiteInventoryResult,
} from './types.ts';

const REGISTRY_DATE = '2026-12-29';

/**
 * Relaciones editoriales propuestas (pendientes de revisión/aprobación humana).
 * Vacío intencionadamente en la Etapa 3B: no se inventan propuestas.
 */
export const PROPOSED_LINK_EDGES: readonly InternalLinkEdge[] = [];

/**
 * Relaciones históricas archivadas (no activas).
 * Se conservan sin borrarse cuando cambie una URL o se retire un enlace.
 */
export const ARCHIVED_LINK_EDGES: readonly InternalLinkEdge[] = [];

function buildGlobalNavEntries(inventory: SiteInventoryResult): GlobalNavLinkEntry[] {
  const entries: GlobalNavLinkEntry[] = [];

  // Header: logo -> /
  const homeNode = getInventoryNodeByPath(inventory, '/');
  if (homeNode) {
    entries.push({
      id: 'gnav-header-logo-home',
      placement: 'header',
      group: 'logo',
      targetId: homeNode.id,
      targetPath: homeNode.path,
      anchorText: 'FG Perspectiva - Inicio',
      relationType: 'global_nav',
      status: 'declared',
      sourceFile: 'components/Header.tsx',
    });
  }

  // Header: NAV_ITEMS (renderizado en escritorio y menú móvil en DOM)
  for (const item of NAV_ITEMS) {
    const normalized = normalizeInventoryPath(item.href);
    const targetNode = getInventoryNodeByPath(inventory, normalized);
    if (!targetNode) continue;

    entries.push({
      id: `gnav-header-primary-${targetNode.id}`,
      placement: 'header',
      group: 'primary_nav',
      targetId: targetNode.id,
      targetPath: targetNode.path,
      anchorText: item.label,
      relationType: 'global_nav',
      status: 'declared',
      sourceFile: 'components/Header.tsx',
      notes: 'NAV_ITEMS se renderiza en el DOM de escritorio y en el overlay móvil.',
    });
  }

  // Footer: navegación interna verificada en components/Layout.tsx (excluye externos: X, Pinterest, Afiliados)
  const footerNavDefinitions: Array<{ path: string; anchorText: string; notes?: string }> = [
    { path: '/biblioteca/', anchorText: 'Biblioteca' },
    { path: '/sistemas-digitales/', anchorText: 'Sistemas' },
    {
      path: '/sobre-fg-perspectiva/',
      anchorText: 'Sobre nosotros',
      notes: 'Etiqueta distinta a la del Header ("Sobre la editorial") para el mismo destino.',
    },
    { path: '/contacto/', anchorText: 'Contacto' },
    { path: '/blog/', anchorText: 'Blog' },
    {
      path: HTML_SITEMAP_PATH,
      anchorText: 'Mapa del sitio',
      notes: 'Destino estructural válido según política confirmada.',
    },
  ];

  for (const def of footerNavDefinitions) {
    const targetNode = getInventoryNodeByPath(inventory, def.path);
    if (!targetNode) continue;

    entries.push({
      id: `gnav-footer-nav-${targetNode.id}`,
      placement: 'footer',
      group: 'footer_nav',
      targetId: targetNode.id,
      targetPath: targetNode.path,
      anchorText: def.anchorText,
      relationType: 'global_nav',
      status: 'declared',
      sourceFile: 'components/Layout.tsx',
      ...(def.notes ? { notes: def.notes } : {}),
    });
  }

  // Footer: páginas legales (components/Layout.tsx)
  const legalLabels: Record<string, string> = {
    '/aviso-legal/': 'Aviso legal',
    '/politica-de-privacidad/': 'Política de privacidad',
    '/politica-de-cookies/': 'Política de cookies',
  };

  for (const rawPath of LEGAL_PATHS) {
    const normalized = normalizeInventoryPath(rawPath);
    const targetNode = getInventoryNodeByPath(inventory, normalized);
    if (!targetNode) continue;

    entries.push({
      id: `gnav-footer-legal-${targetNode.id}`,
      placement: 'footer',
      group: 'footer_legal',
      targetId: targetNode.id,
      targetPath: targetNode.path,
      anchorText: legalLabels[normalized] || targetNode.title,
      relationType: 'global_nav',
      status: 'declared',
      sourceFile: 'components/Layout.tsx',
    });
  }

  return entries;
}

/**
 * Construye el registro central `Link Registry` derivando únicamente relaciones
 * reales verificables en las fuentes de datos del proyecto.
 *
 * Criterios anti-duplicación:
 * - La navegación global compartida vive en `globalNav` (no se multiplica por 50 páginas).
 * - Cada relación en `edges` tiene ID determinista y clave única
 *   `(sourceId, targetId, relationType, placement)`.
 * - Los enlaces aún no declarables en datos (p. ej. `sibling_book` codificados en JSX
 *   o `editorial_contextual` aún sin soporte inline) no se inventan: quedan listados
 *   en `pendingDataSources`.
 */
export function buildLinkRegistry(
  inventory: SiteInventoryResult = buildSiteInventory()
): LinkRegistryResult {
  const globalNav = buildGlobalNavEntries(inventory);
  const edges: InternalLinkEdge[] = [];
  const seenKeys = new Set<string>();

  const pushEdge = (edge: InternalLinkEdge) => {
    const key = `${edge.sourceId}|${edge.targetId}|${edge.relationType}|${edge.placement}`;
    if (seenKeys.has(key)) return;
    seenKeys.add(key);
    edges.push(edge);
  };

  // 1. Biblioteca -> 6 rutas comerciales (structural / directory)
  for (const category of FEATURED_BOOKS) {
    const routeNode = getInventoryNodeByPath(inventory, category.path);
    if (!routeNode) continue;

    pushEdge({
      id: `edge-struct-page-library-to-${routeNode.id}`,
      sourceId: 'page-library',
      targetId: routeNode.id,
      relationType: 'structural',
      placement: 'directory',
      anchorText: category.category,
      status: 'declared',
      editorialReason: 'Organización jerárquica de la Biblioteca hacia sus seis rutas comerciales.',
      createdAt: REGISTRY_DATE,
      lastValidatedAt: null,
    });

    // 2. Ruta comercial -> libros activos (structural / card_grid)
    for (const book of category.books || []) {
      if (book.isAvailable === false) continue;
      const bookNode = getInventoryNodeByPath(inventory, book.path);
      if (!bookNode) continue;

      pushEdge({
        id: `edge-struct-${routeNode.id}-to-${bookNode.id}`,
        sourceId: routeNode.id,
        targetId: bookNode.id,
        relationType: 'structural',
        placement: 'card_grid',
        anchorText: book.title,
        status: 'declared',
        editorialReason: `Pertenencia comercial del libro a la ruta ${category.category}.`,
        createdAt: REGISTRY_DATE,
        lastValidatedAt: null,
      });
    }
  }

  // 3. Portada del blog -> 6 categorías editoriales (incluye vacías según política STRUCTURAL)
  for (const category of BLOG_CATEGORIES) {
    const catNode = inventory.byId[category.id];
    if (!catNode) continue;

    pushEdge({
      id: `edge-struct-page-blog-home-to-${catNode.id}`,
      sourceId: 'page-blog-home',
      targetId: catNode.id,
      relationType: 'structural',
      placement: 'directory',
      anchorText: category.name,
      status: 'declared',
      editorialReason: catNode.indexable
        ? 'Navegación principal desde la portada del blog hacia categoría editorial activa.'
        : 'Navegación estructural desde la portada del blog hacia categoría vacía (noindex, follow; no editorial).',
      createdAt: REGISTRY_DATE,
      lastValidatedAt: null,
    });
  }

  // 4. Artículos publicados del blog (borradores piloto excluidos de relaciones activas)
  const publishedBySlug = new Map(
    BLOG_ARTICLE_INDEX.filter(isArticlePublished).map((a) => [a.slug, a])
  );
  const aboutNode = getInventoryNodeByPath(
    inventory,
    INTERNAL_LINKING_POLICY.authorInternalPath
  );

  for (const article of publishedBySlug.values()) {
    const artNode = inventory.byId[article.id];
    const catNode = inventory.byId[article.categoryId];
    if (!artNode) continue;

    // 4a. Categoría -> artículo publicado (structural / card_grid)
    if (catNode) {
      pushEdge({
        id: `edge-struct-${catNode.id}-to-${artNode.id}`,
        sourceId: catNode.id,
        targetId: artNode.id,
        relationType: 'structural',
        placement: 'card_grid',
        anchorText: article.title,
        status: 'declared',
        editorialReason: `Listado estructural de artículos publicados en ${catNode.title}.`,
        createdAt: REGISTRY_DATE,
        lastValidatedAt: null,
      });

      // 4b. Artículo -> categoría (breadcrumb)
      pushEdge({
        id: `edge-crumb-${artNode.id}-to-${catNode.id}`,
        sourceId: artNode.id,
        targetId: catNode.id,
        relationType: 'breadcrumb',
        placement: 'breadcrumb',
        anchorText: catNode.title,
        status: 'declared',
        editorialReason: 'Jerarquía editorial mediante migas de pan del artículo hacia su categoría.',
        createdAt: REGISTRY_DATE,
        lastValidatedAt: null,
      });
    }

    // 4c. Firma de autoría -> /sobre-fg-perspectiva/ (STRUCTURAL; no consume cupo de 4)
    if (aboutNode && article.author?.url) {
      const hasAbsoluteUrl = /^https?:\/\//i.test(article.author.url);
      pushEdge({
        id: `edge-author-${artNode.id}-to-${aboutNode.id}`,
        sourceId: artNode.id,
        targetId: aboutNode.id,
        relationType: 'author_reference',
        placement: 'body',
        anchorText: article.author.name,
        status: 'declared',
        editorialReason:
          'Firma fija de autoría del artículo (política confirmada: enlace estructural exento del límite de 4).',
        createdAt: REGISTRY_DATE,
        lastValidatedAt: null,
        ...(hasAbsoluteUrl
          ? {
              notes: `author.url actual en el archivo del artículo es absoluta ("${article.author.url}"); pendiente de normalizar a "${INTERNAL_LINKING_POLICY.authorInternalPath}" cuando se autorice.`,
            }
          : {}),
      });
    }

    // 4d. Artículos relacionados explícitos (editorial_related / related_block)
    for (const relSlug of article.relatedArticleSlugs) {
      const targetArticle = publishedBySlug.get(relSlug);
      if (!targetArticle) continue;
      const targetNode = inventory.byId[targetArticle.id];
      if (!targetNode) continue;

      pushEdge({
        id: `edge-rel-${artNode.id}-to-${targetNode.id}`,
        sourceId: artNode.id,
        targetId: targetNode.id,
        relationType: 'editorial_related',
        placement: 'related_block',
        anchorText: targetArticle.title,
        status: 'declared',
        editorialReason: 'Relación editorial explícita declarada en relatedArticleSlugs.',
        createdAt: REGISTRY_DATE,
        lastValidatedAt: null,
      });
    }
  }

  // 5. Incorporar propuestas y archivados declarados (actualmente vacíos)
  for (const edge of PROPOSED_LINK_EDGES) pushEdge(edge);
  for (const edge of ARCHIVED_LINK_EDGES) pushEdge(edge);

  const byId: Record<string, InternalLinkEdge> = {};
  for (const edge of edges) {
    if (!(edge.id in byId)) byId[edge.id] = edge;
  }

  return {
    generatedAt: REGISTRY_DATE,
    globalNav,
    edges,
    byId,
    pendingDataSources: [
      'sibling_book: los enlaces entre libros hermanos viven hoy en JSX individual de las 23 vistas (*View.tsx); se contrastarán como "detected" en la Etapa 3D.',
      'editorial_contextual: el motor BlogContentBlock aún no admite enlaces inline dentro de párrafos (previsto para Etapa 3F).',
      'commercial_bridge: no existen todavía enlaces editoriales entre blog y libros/rutas comerciales.',
      'detected: los enlaces extraídos del HTML prerenderizado (dist/*.html) se incorporarán en la Etapa 3D sin mezclarse con relaciones declaradas.',
      'proposed: sin propuestas editoriales cargadas en la Etapa 3B (requieren flujo Editorial Preflight / autorización editorial).',
    ],
  };
}

export function getEdgesBySource(
  registry: LinkRegistryResult,
  sourceId: string
): InternalLinkEdge[] {
  return registry.edges.filter((edge) => edge.sourceId === sourceId);
}

export function getEdgesByTarget(
  registry: LinkRegistryResult,
  targetId: string
): InternalLinkEdge[] {
  return registry.edges.filter((edge) => edge.targetId === targetId);
}

export function getEdgesByRelationType(
  registry: LinkRegistryResult,
  relationType: InternalLinkRelationType
): InternalLinkEdge[] {
  return registry.edges.filter((edge) => edge.relationType === relationType);
}

export function getEdgesByStatus(
  registry: LinkRegistryResult,
  status: InternalLinkStatus
): InternalLinkEdge[] {
  return registry.edges.filter((edge) => edge.status === status);
}

const VALID_RELATION_TYPES = new Set<InternalLinkRelationType>([
  'global_nav',
  'structural',
  'breadcrumb',
  'editorial_contextual',
  'editorial_related',
  'commercial_bridge',
  'sibling_book',
  'author_reference',
]);

const VALID_PLACEMENTS = new Set<InternalLinkPlacement>([
  'header',
  'footer',
  'breadcrumb',
  'body',
  'sidebar',
  'related_block',
  'card_grid',
  'directory',
  'other',
]);

const VALID_STATUSES = new Set<InternalLinkStatus>([
  'declared',
  'detected',
  'proposed',
  'approved',
  'invalid',
  'archived',
]);

const EDITORIAL_RELATION_TYPES = new Set<InternalLinkRelationType>([
  'editorial_contextual',
  'editorial_related',
  'commercial_bridge',
]);

/**
 * Valida la integridad referencial y ausencia de duplicados del Link Registry.
 * No ejecuta reglas del motor Link Rules Engine (Etapa 3C) ni auditoría HTML (Etapa 3D).
 */
export function validateLinkRegistry(
  registry: LinkRegistryResult = buildLinkRegistry(),
  inventory: SiteInventoryResult = buildSiteInventory()
): LinkRegistryValidationResult {
  const issues: LinkRegistryValidationIssue[] = [];
  const seenIds = new Set<string>();
  const seenTuples = new Set<string>();

  const byRelationType: Record<InternalLinkRelationType, number> = {
    global_nav: 0,
    structural: 0,
    breadcrumb: 0,
    editorial_contextual: 0,
    editorial_related: 0,
    commercial_bridge: 0,
    sibling_book: 0,
    author_reference: 0,
  };

  const byPlacement: Record<InternalLinkPlacement, number> = {
    header: 0,
    footer: 0,
    breadcrumb: 0,
    body: 0,
    sidebar: 0,
    related_block: 0,
    card_grid: 0,
    directory: 0,
    other: 0,
  };

  const byStatus: Record<InternalLinkStatus, number> = {
    declared: 0,
    detected: 0,
    proposed: 0,
    approved: 0,
    invalid: 0,
    archived: 0,
  };

  // Validar entradas globales
  const seenGlobalIds = new Set<string>();
  for (const nav of registry.globalNav) {
    if (seenGlobalIds.has(nav.id)) {
      issues.push({
        level: 'error',
        code: 'DUPLICATE_GLOBAL_NAV_ID',
        message: `ID duplicado en globalNav: "${nav.id}".`,
        edgeId: nav.id,
      });
    }
    seenGlobalIds.add(nav.id);

    const target = inventory.byId[nav.targetId];
    if (!target) {
      issues.push({
        level: 'error',
        code: 'MISSING_GLOBAL_NAV_TARGET',
        message: `Destino globalNav inexistente en inventario: "${nav.targetId}".`,
        edgeId: nav.id,
      });
    } else if (!target.allowsStructuralLinks) {
      issues.push({
        level: 'error',
        code: 'INVALID_GLOBAL_NAV_TARGET',
        message: `Destino globalNav no válido como enlace estructural: "${target.path}".`,
        edgeId: nav.id,
      });
    }
  }

  // Validar relaciones declaradas
  for (const edge of registry.edges) {
    if (seenIds.has(edge.id)) {
      issues.push({
        level: 'error',
        code: 'DUPLICATE_EDGE_ID',
        message: `ID duplicado en Link Registry: "${edge.id}".`,
        edgeId: edge.id,
      });
    }
    seenIds.add(edge.id);

    const tupleKey = `${edge.sourceId}|${edge.targetId}|${edge.relationType}|${edge.placement}`;
    if (seenTuples.has(tupleKey)) {
      issues.push({
        level: 'error',
        code: 'DUPLICATE_EDGE_TUPLE',
        message: `Relación duplicada (${tupleKey}).`,
        edgeId: edge.id,
      });
    }
    seenTuples.add(tupleKey);

    if (!VALID_RELATION_TYPES.has(edge.relationType)) {
      issues.push({
        level: 'error',
        code: 'INVALID_RELATION_TYPE',
        message: `Tipo de relación inválido: "${edge.relationType}".`,
        edgeId: edge.id,
      });
    } else {
      byRelationType[edge.relationType] += 1;
    }

    if (!VALID_PLACEMENTS.has(edge.placement)) {
      issues.push({
        level: 'error',
        code: 'INVALID_PLACEMENT',
        message: `Ubicación inválida: "${edge.placement}".`,
        edgeId: edge.id,
      });
    } else {
      byPlacement[edge.placement] += 1;
    }

    if (!VALID_STATUSES.has(edge.status)) {
      issues.push({
        level: 'error',
        code: 'INVALID_EDGE_STATUS',
        message: `Estado de relación inválido: "${edge.status}".`,
        edgeId: edge.id,
      });
    } else {
      byStatus[edge.status] += 1;
    }

    const source = inventory.byId[edge.sourceId];
    const target = inventory.byId[edge.targetId];

    if (!source) {
      issues.push({
        level: 'error',
        code: 'MISSING_SOURCE_NODE',
        message: `sourceId inexistente en inventario: "${edge.sourceId}".`,
        edgeId: edge.id,
      });
    }
    if (!target) {
      issues.push({
        level: 'error',
        code: 'MISSING_TARGET_NODE',
        message: `targetId inexistente en inventario: "${edge.targetId}".`,
        edgeId: edge.id,
      });
    }

    if (edge.status === 'declared' || edge.status === 'approved') {
      if (target && target.status !== 'published') {
        issues.push({
          level: 'error',
          code: 'ACTIVE_EDGE_TO_UNPUBLISHED',
          message: `Relación activa apunta a destino no publicado: "${target.path}" (${target.status}).`,
          edgeId: edge.id,
        });
      }

      if (
        target &&
        EDITORIAL_RELATION_TYPES.has(edge.relationType) &&
        !target.allowsEditorialRecommendation
      ) {
        issues.push({
          level: 'error',
          code: 'EDITORIAL_EDGE_TO_NON_EDITORIAL_TARGET',
          message: `Relación editorial apunta a destino no elegible editorialmente: "${target.path}".`,
          edgeId: edge.id,
        });
      }
    }

    if (edge.notes && edge.notes.includes('author.url actual')) {
      issues.push({
        level: 'observation',
        code: 'AUTHOR_URL_ABSOLUTE_PENDING',
        message: `Referencia de autoría en "${edge.sourceId}" aún usa URL absoluta en el archivo fuente del artículo (pendiente de normalización futura).`,
        edgeId: edge.id,
      });
    }
  }

  return {
    valid: issues.every((i) => i.level !== 'error'),
    issues,
    stats: {
      totalEdges: registry.edges.length,
      totalGlobalNavEntries: registry.globalNav.length,
      byRelationType,
      byPlacement,
      byStatus,
    },
  };
}
