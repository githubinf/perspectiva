import { FEATURED_BOOKS, HTML_SITEMAP_PATH, LEGAL_PATHS, NAV_ITEMS } from '../constants.tsx';
import { BLOG_CATEGORIES } from '../blog/categories.ts';
import { BLOG_ARTICLE_INDEX } from '../blog/articles/index.ts';
import { isArticlePublished, type BlogArticle } from '../blog/types.ts';
import pilotEstrategia001 from '../blog/articles/pilots/pilot-estrategia-001.ts';
import pilotContenidos001 from '../blog/articles/pilots/pilot-contenidos-001.ts';
import pilotMarketing001 from '../blog/articles/pilots/pilot-marketing-001.ts';
import pilotMonetizacion001 from '../blog/articles/pilots/pilot-monetizacion-001.ts';
import pilotIa001 from '../blog/articles/pilots/pilot-ia-001.ts';
import pilotEmprendimiento001 from '../blog/articles/pilots/pilot-emprendimiento-001.ts';
import artEstrategia001 from '../blog/articles/estrategia/art-estrategia-001.ts';
import artContenidos001 from '../blog/articles/contenidos/art-contenidos-001.ts';
import artMarketing001 from '../blog/articles/marketing/art-marketing-001.ts';
import artMonetizacion001 from '../blog/articles/monetizacion/art-monetizacion-001.ts';
import artIa001 from '../blog/articles/ia/art-ia-001.ts';
import artEmprendimiento001 from '../blog/articles/emprendimiento/art-emprendimiento-001.ts';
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

const REGISTRY_DATE = '2026-12-31';

const REGISTERED_ARTICLE_MODULES_BY_ID: Readonly<Record<string, BlogArticle>> = {
  [pilotEstrategia001.id]: pilotEstrategia001,
  [pilotContenidos001.id]: pilotContenidos001,
  [pilotMarketing001.id]: pilotMarketing001,
  [pilotMonetizacion001.id]: pilotMonetizacion001,
  [pilotIa001.id]: pilotIa001,
  [pilotEmprendimiento001.id]: pilotEmprendimiento001,
  [artEstrategia001.id]: artEstrategia001,
  [artContenidos001.id]: artContenidos001,
  [artMarketing001.id]: artMarketing001,
  [artMonetizacion001.id]: artMonetizacion001,
  [artIa001.id]: artIa001,
  [artEmprendimiento001.id]: artEmprendimiento001,
};

const COMMERCIAL_BRIDGE_TARGET_TYPES = new Set([
  'book',
  'commercial_hub',
  'library',
  'systems',
]);

const RELATED_ARTICLES_BLOCK_LIMIT = 3;

function normalizeTagForFallback(tag: string): string {
  return tag
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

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
 * - Los enlaces `sibling_book` (74 pares) se derivan de `FEATURED_BOOKS` con la
 *   misma regla determinista que aplican las 23 vistas de libros (`filter !== self`, `slice(0, 4)`).
 * - Los enlaces `editorial_related` de auto-relleno se derivan con la misma regla
 *   determinista que `StaticFileBlogRepository.getRelatedPublishedArticles()` dentro del
 *   presupuesto global de 4 destinos editoriales únicos (sin tocar `blogRepository.ts`).
 * - Los enlaces `detected` del HTML prerenderizado (3D) y `proposed` permanecen separados.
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
    const activeBooks = (category.books || []).filter((b) => b.isAvailable !== false);
    for (const book of activeBooks) {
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

      // 2b. Libros hermanos de la misma ruta comercial (sibling_book / related_block, exento del cupo de 4)
      const siblingBooks = activeBooks
        .filter((candidate) => candidate.slug !== book.slug)
        .slice(0, 4);

      for (const sibling of siblingBooks) {
        const siblingNode = getInventoryNodeByPath(inventory, sibling.path);
        if (!siblingNode || siblingNode.id === bookNode.id) continue;

        pushEdge({
          id: `edge-sibling-${bookNode.id}-to-${siblingNode.id}`,
          sourceId: bookNode.id,
          targetId: siblingNode.id,
          relationType: 'sibling_book',
          placement: 'related_block',
          anchorText: sibling.title,
          status: 'declared',
          editorialReason: `Relación determinista entre libros hermanos de la ruta comercial ${category.category} (derivada de FEATURED_BOOKS, slice(0, 4)).`,
          createdAt: REGISTRY_DATE,
          lastValidatedAt: null,
        });
      }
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
    // 4e. Enlaces contextuales inline y puentes comerciales declarados en BlogContentBlock (Etapa 3F)
    const fullArticle = REGISTERED_ARTICLE_MODULES_BY_ID[article.id];
    const inlineTargetPaths = new Set<string>();
    if (fullArticle && isArticlePublished(fullArticle)) {
      const selfPath = normalizeInventoryPath(fullArticle.path);
      for (const block of fullArticle.content) {
        if (block.type !== 'paragraph' || !Array.isArray(block.segments)) continue;
        for (const segment of block.segments) {
          if (segment.type !== 'link') continue;
          const normalizedTarget = normalizeInventoryPath(segment.targetPath);
          if (
            !normalizedTarget ||
            normalizedTarget === selfPath ||
            normalizedTarget === INTERNAL_LINKING_POLICY.authorInternalPath
          ) {
            continue;
          }
          inlineTargetPaths.add(normalizedTarget);
          const targetNode = getInventoryNodeByPath(inventory, normalizedTarget);
          if (!targetNode || targetNode.status !== 'published') continue;

          const declaredSegmentRelation = segment.relationType ?? 'editorial_contextual';
          const canonicalRelationType: InternalLinkRelationType =
            declaredSegmentRelation === 'commercial_bridge' ||
            COMMERCIAL_BRIDGE_TARGET_TYPES.has(targetNode.type)
              ? 'commercial_bridge'
              : 'editorial_contextual';

          const relationNote =
            declaredSegmentRelation !== canonicalRelationType
              ? `El segmento en el artículo declara "${declaredSegmentRelation}"; se registra como "${canonicalRelationType}" por destino "${targetNode.type}" para coherencia con la clasificación canónica de 3D.`
              : undefined;

          pushEdge({
            id: `edge-inline-${artNode.id}-${segment.id}`,
            sourceId: artNode.id,
            targetId: targetNode.id,
            relationType: canonicalRelationType,
            placement: 'body',
            anchorText: segment.anchorText,
            status: 'declared',
            editorialReason:
              canonicalRelationType === 'commercial_bridge'
                ? 'Puente comercial editorial declarado en segmento inline del artículo (Etapa 3F).'
                : 'Enlace contextual editorial declarado en segmento inline del artículo (Etapa 3F).',
            createdAt: REGISTRY_DATE,
            lastValidatedAt: null,
            ...(relationNote ? { notes: relationNote } : {}),
          });
        }
      }
    }

    // 4f. Auto-relleno determinista de editorial_related (paridad con StaticFileBlogRepository.getRelatedPublishedArticles)
    const remainingBudget = Math.max(
      0,
      INTERNAL_LINKING_POLICY.maxEditorialDestinationsPerArticle - inlineTargetPaths.size
    );
    const effectiveRelatedLimit = Math.min(RELATED_ARTICLES_BLOCK_LIMIT, remainingBudget);
    const selectedRelatedSlugs = new Set<string>();
    for (const relSlug of article.relatedArticleSlugs) {
      const targetArticle = publishedBySlug.get(relSlug);
      if (!targetArticle || targetArticle.slug === article.slug) continue;
      if (inlineTargetPaths.has(normalizeInventoryPath(targetArticle.path))) continue;
      selectedRelatedSlugs.add(targetArticle.slug);
      if (selectedRelatedSlugs.size >= effectiveRelatedLimit) break;
    }

    if (selectedRelatedSlugs.size < effectiveRelatedLimit) {
      const currentTags = new Set(article.tags.map(normalizeTagForFallback));
      const fallbackCandidates = [...publishedBySlug.values()]
        .filter((candidate) => {
          if (candidate.slug === article.slug) return false;
          if (selectedRelatedSlugs.has(candidate.slug)) return false;
          return !inlineTargetPaths.has(normalizeInventoryPath(candidate.path));
        })
        .map((candidate) => {
          const sameCategory = candidate.categorySlug === article.categorySlug ? 10 : 0;
          const sharedTags = candidate.tags.reduce(
            (acc, tag) => acc + (currentTags.has(normalizeTagForFallback(tag)) ? 1 : 0),
            0
          );
          return { article: candidate, score: sameCategory + sharedTags };
        })
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score);

      for (const entry of fallbackCandidates) {
        const targetNode = inventory.byId[entry.article.id];
        if (!targetNode || targetNode.status !== 'published') continue;
        selectedRelatedSlugs.add(entry.article.slug);

        pushEdge({
          id: `edge-rel-fallback-${artNode.id}-to-${targetNode.id}`,
          sourceId: artNode.id,
          targetId: targetNode.id,
          relationType: 'editorial_related',
          placement: 'related_block',
          anchorText: entry.article.title,
          status: 'declared',
          editorialReason:
            'Auto-relleno determinista de artículos relacionados (misma categoría y etiquetas compartidas) dentro del presupuesto editorial de 4; equivalente a StaticFileBlogRepository.getRelatedPublishedArticles().',
          createdAt: REGISTRY_DATE,
          lastValidatedAt: null,
        });

        if (selectedRelatedSlugs.size >= effectiveRelatedLimit) break;
      }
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
      'detected: los enlaces extraídos del HTML prerenderizado (dist/*.html) se contrastan en la Etapa 3D sin mezclarse con relaciones declaradas.',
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
