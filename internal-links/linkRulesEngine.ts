import { buildSiteInventory } from './siteInventory.ts';
import { buildLinkRegistry } from './linkRegistry.ts';
import {
  INTERNAL_LINKING_POLICY,
  type ArticleEditorialBudget,
  type DirectedLinkGraphSummary,
  type InternalLinkEdge,
  type InternalLinkRelationType,
  type InternalPageNode,
  type InternalPageType,
  type LinkRegistryResult,
  type LinkRulesEvaluationResult,
  type NodeConnectivityReport,
  type OrphanClassification,
  type RelatedFallbackCandidateExclusion,
  type RelatedFallbackPlan,
  type RuleViolation,
  type SiteInventoryResult,
} from './types.ts';

const RULES_ENGINE_DATE = '2026-12-29';

const BUDGET_CONSUMING_RELATIONS = new Set<InternalLinkRelationType>([
  'editorial_contextual',
  'editorial_related',
  'commercial_bridge',
]);

const EDITORIAL_RELATION_TYPES = new Set<InternalLinkRelationType>([
  'editorial_contextual',
  'editorial_related',
  'commercial_bridge',
]);

const ACTIVE_EDGE_STATUSES = new Set(['declared', 'approved', 'detected']);

const EXEMPT_FROM_EDITORIAL_ORPHAN = new Set<InternalPageType>([
  'legal',
  'utility',
  'special',
  'home',
]);

const COMMERCIAL_NODE_TYPES = new Set<InternalPageType>([
  'book',
  'commercial_hub',
  'library',
  'systems',
]);

const EDITORIAL_NODE_TYPES = new Set<InternalPageType>([
  'blog_article',
  'blog_category',
  'blog_hub',
]);

const GENERIC_ANCHOR_PATTERNS = new Set([
  'haz clic aqui',
  'haz click aqui',
  'click aqui',
  'clic aqui',
  'click here',
  'aqui',
  'leer mas',
  'ver mas',
  'mas informacion',
  'enlace',
  'link',
  'pulsa aqui',
  'ir',
  'ver',
]);

function normalizeAnchorForCheck(raw: string): string {
  return (raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[.,;:!?¿¡()[\]{}"'«»]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Un nodo es destino estructural válido si la política del inventario lo permite,
 * independientemente de si es indexable (`index, follow` o `noindex, follow`).
 */
export function isEligibleStructuralTarget(node: InternalPageNode | null | undefined): boolean {
  if (!node) return false;
  return node.allowsStructuralLinks === true;
}

/**
 * Un nodo es destino editorial válido únicamente si está publicado y es
 * elegible editorialmente (excluye draft, in_review, archived, special,
 * categorías vacías, páginas legales, /mapa-del-sitio/ y home).
 */
export function isEligibleEditorialTarget(node: InternalPageNode | null | undefined): boolean {
  if (!node) return false;
  return node.status === 'published' && node.allowsEditorialRecommendation === true;
}

/**
 * Solo los enlaces editoriales del contenido del artículo consumen el cupo de 4.
 * `author_reference`, `global_nav`, `breadcrumb`, `structural` y `sibling_book` quedan exentos.
 */
export function isEditorialBudgetConsuming(edge: Pick<InternalLinkEdge, 'relationType'>): boolean {
  return BUDGET_CONSUMING_RELATIONS.has(edge.relationType);
}

/**
 * Detecta anchors vacíos o excesivamente genéricos sin exigir coincidencia exacta de keywords.
 */
export function isGenericOrEmptyAnchor(anchorText: string): 'empty' | 'generic' | null {
  const normalized = normalizeAnchorForCheck(anchorText);
  if (!normalized) return 'empty';
  if (GENERIC_ANCHOR_PATTERNS.has(normalized)) return 'generic';
  return null;
}

/**
 * Evalúa la compatibilidad arquitectónica entre tipo de página origen,
 * tipo de página destino y tipo de relación.
 */
export function checkRelationCompatibility(
  source: InternalPageNode,
  target: InternalPageNode,
  edge: Pick<InternalLinkEdge, 'relationType'>
): string | null {
  if (source.id === target.id && edge.relationType !== 'global_nav') {
    return `Auto-enlace no permitido desde "${source.path}" hacia sí misma (${edge.relationType}).`;
  }

  switch (edge.relationType) {
    case 'sibling_book':
      if (source.type !== 'book' || target.type !== 'book') {
        return `La relación "sibling_book" exige origen y destino de tipo "book" (recibido: ${source.type} -> ${target.type}).`;
      }
      return null;

    case 'author_reference':
      if (target.type !== 'institutional') {
        return `La relación "author_reference" debe apuntar a un nodo "institutional" (recibido: ${target.type}).`;
      }
      return null;

    case 'editorial_related':
      if (source.type !== 'blog_article' || target.type !== 'blog_article') {
        return `La relación "editorial_related" exige origen y destino de tipo "blog_article" (recibido: ${source.type} -> ${target.type}).`;
      }
      return null;

    case 'commercial_bridge': {
      const edToCom = EDITORIAL_NODE_TYPES.has(source.type) && COMMERCIAL_NODE_TYPES.has(target.type);
      const comToEd = COMMERCIAL_NODE_TYPES.has(source.type) && EDITORIAL_NODE_TYPES.has(target.type);
      if (!edToCom && !comToEd) {
        return `La relación "commercial_bridge" debe conectar un nodo editorial con uno comercial (recibido: ${source.type} -> ${target.type}).`;
      }
      return null;
    }

    case 'breadcrumb':
      if (target.status !== 'published' && target.type !== 'home') {
        return `El destino de "breadcrumb" debe estar publicado (recibido: ${target.status}).`;
      }
      return null;

    case 'editorial_contextual':
      if (!isEligibleEditorialTarget(target)) {
        return `Destino no elegible editorialmente para "editorial_contextual": "${target.path}" (status=${target.status}, editorial=${target.allowsEditorialRecommendation}).`;
      }
      return null;

    case 'structural':
    case 'global_nav':
      if (!isEligibleStructuralTarget(target)) {
        return `Destino no elegible estructuralmente para "${edge.relationType}": "${target.path}" (status=${target.status}, structural=${target.allowsStructuralLinks}).`;
      }
      return null;

    default:
      return `Tipo de relación no reconocido: "${String(edge.relationType)}".`;
  }
}

/**
 * Calcula el presupuesto editorial de un artículo del blog (tope global combinado de 4
 * destinos editoriales únicos). Excluye author_reference, breadcrumb, structural y global_nav.
 */
export function evaluateArticleEditorialBudget(
  articleId: string,
  edges: readonly InternalLinkEdge[],
  maxAllowed: number = INTERNAL_LINKING_POLICY.maxEditorialDestinationsPerArticle
): ArticleEditorialBudget {
  const activeOutgoing = edges.filter(
    (edge) => edge.sourceId === articleId && ACTIVE_EDGE_STATUSES.has(edge.status)
  );

  const editorialEdges = activeOutgoing.filter(isEditorialBudgetConsuming);
  const exemptStructuralCount = activeOutgoing.length - editorialEdges.length;

  const targetCounts = new Map<string, number>();
  for (const edge of editorialEdges) {
    targetCounts.set(edge.targetId, (targetCounts.get(edge.targetId) || 0) + 1);
  }

  const uniqueEditorialTargetIds = Array.from(targetCounts.keys());
  const duplicateTargetIds = Array.from(targetCounts.entries())
    .filter(([, count]) => count > 1)
    .map(([targetId]) => targetId);

  return {
    articleId,
    maxAllowed,
    editorialEdgesCount: editorialEdges.length,
    uniqueEditorialTargetIds,
    exemptStructuralCount,
    remainingBudget: Math.max(0, maxAllowed - uniqueEditorialTargetIds.length),
    exceedsLimit: uniqueEditorialTargetIds.length > maxAllowed,
    duplicateTargetIds,
  };
}

export interface RelatedFallbackOptions {
  articleId: string;
  existingEdges: readonly InternalLinkEdge[];
  candidateTargetIds: readonly string[];
  inventory: SiteInventoryResult;
  maxRelatedLimit?: number;
  maxEditorialBudget?: number;
}

/**
 * Planifica de forma determinista el fallback de artículos relacionados para
 * futura integración con `BlogRelatedArticles` (sin modificar el componente público).
 *
 * Garantías:
 * - Excluye destinos ya usados en enlaces editoriales activos del artículo (body / related / commercial).
 * - Excluye duplicados dentro de los propios candidatos.
 * - Excluye contenidos no publicados o no elegibles editorialmente (draft, in_review, archived, categorías vacías).
 * - Respeta estrictamente el presupuesto editorial restante respecto al tope global de 4.
 */
export function planRelatedArticlesFallback(
  options: RelatedFallbackOptions
): RelatedFallbackPlan {
  const {
    articleId,
    existingEdges,
    candidateTargetIds,
    inventory,
    maxRelatedLimit,
    maxEditorialBudget = INTERNAL_LINKING_POLICY.maxEditorialDestinationsPerArticle,
  } = options;

  const budget = evaluateArticleEditorialBudget(articleId, existingEdges, maxEditorialBudget);
  const alreadyUsedSet = new Set(budget.uniqueEditorialTargetIds);
  const remainingBefore = budget.remainingBudget;
  const maxSelectable =
    typeof maxRelatedLimit === 'number'
      ? Math.max(0, Math.min(remainingBefore, maxRelatedLimit))
      : remainingBefore;

  const selectedTargetIds: string[] = [];
  const seenCandidates = new Set<string>();
  const excludedCandidates: RelatedFallbackCandidateExclusion[] = [];

  for (const targetId of candidateTargetIds) {
    if (targetId === articleId) {
      excludedCandidates.push({ targetId, reason: 'self' });
      continue;
    }

    if (seenCandidates.has(targetId)) {
      excludedCandidates.push({ targetId, reason: 'duplicate_candidate' });
      continue;
    }
    seenCandidates.add(targetId);

    if (alreadyUsedSet.has(targetId)) {
      excludedCandidates.push({ targetId, reason: 'already_used' });
      continue;
    }

    const node = inventory.byId[targetId];
    if (!node) {
      excludedCandidates.push({ targetId, reason: 'missing_node' });
      continue;
    }

    if (!isEligibleEditorialTarget(node) || node.type !== 'blog_article') {
      excludedCandidates.push({ targetId, reason: 'not_eligible_editorial' });
      continue;
    }

    if (selectedTargetIds.length >= maxSelectable) {
      excludedCandidates.push({ targetId, reason: 'budget_exhausted' });
      continue;
    }

    selectedTargetIds.push(targetId);
  }

  return {
    articleId,
    maxEditorialBudget,
    alreadyUsedEditorialTargetIds: budget.uniqueEditorialTargetIds,
    remainingBudgetBeforeFallback: remainingBefore,
    selectedTargetIds,
    remainingBudgetAfterFallback: Math.max(0, remainingBefore - selectedTargetIds.length),
    excludedCandidates,
  };
}

/**
 * Construye el resumen del grafo dirigido a partir del inventario (3A) y el
 * registro de enlaces (3B), diferenciando navegación global, estructural y editorial.
 * No lee dist/*.html (eso corresponde a la Etapa 3D).
 */
export function buildDirectedGraphSummary(
  inventory: SiteInventoryResult,
  registry: LinkRegistryResult
): DirectedLinkGraphSummary {
  const activeEdges = registry.edges.filter((e) => ACTIVE_EDGE_STATUSES.has(e.status));
  const globalNavTargetIds = new Set(registry.globalNav.map((g) => g.targetId));

  const inboundTotal = new Map<string, number>();
  const outboundTotal = new Map<string, number>();
  const inboundEditorial = new Map<string, number>();
  const outboundEditorial = new Map<string, number>();
  const inboundStructural = new Map<string, number>();

  // Grafo no dirigido auxiliar solo con aristas de contenido/estructura (sin navegación global)
  const undirected = new Map<string, Set<string>>();
  for (const node of inventory.nodes) {
    if (node.status === 'published') {
      undirected.set(node.id, new Set());
    }
    inboundTotal.set(node.id, 0);
    outboundTotal.set(node.id, 0);
    inboundEditorial.set(node.id, 0);
    outboundEditorial.set(node.id, 0);
    inboundStructural.set(node.id, 0);
  }

  for (const edge of activeEdges) {
    const src = inventory.byId[edge.sourceId];
    const tgt = inventory.byId[edge.targetId];
    if (!src || !tgt) continue;

    outboundTotal.set(src.id, (outboundTotal.get(src.id) || 0) + 1);
    inboundTotal.set(tgt.id, (inboundTotal.get(tgt.id) || 0) + 1);

    if (EDITORIAL_RELATION_TYPES.has(edge.relationType)) {
      outboundEditorial.set(src.id, (outboundEditorial.get(src.id) || 0) + 1);
      inboundEditorial.set(tgt.id, (inboundEditorial.get(tgt.id) || 0) + 1);
    } else {
      inboundStructural.set(tgt.id, (inboundStructural.get(tgt.id) || 0) + 1);
    }

    if (undirected.has(src.id) && undirected.has(tgt.id)) {
      undirected.get(src.id)!.add(tgt.id);
      undirected.get(tgt.id)!.add(src.id);
    }
  }

  // Navegación global aporta entrada estructural a sus destinos sin inflar aristas declaradas
  for (const targetId of globalNavTargetIds) {
    if (inboundStructural.has(targetId)) {
      inboundStructural.set(targetId, (inboundStructural.get(targetId) || 0) + 1);
      inboundTotal.set(targetId, (inboundTotal.get(targetId) || 0) + 1);
    }
  }

  const nodeMetrics: Record<string, NodeConnectivityReport> = {};
  const emptyPublishedCategoryIds: string[] = [];

  for (const node of inventory.nodes) {
    const totalIn = inboundTotal.get(node.id) || 0;
    const totalOut = outboundTotal.get(node.id) || 0;
    const edIn = inboundEditorial.get(node.id) || 0;
    const edOut = outboundEditorial.get(node.id) || 0;
    const structIn = inboundStructural.get(node.id) || 0;
    const excluded = EXEMPT_FROM_EDITORIAL_ORPHAN.has(node.type) || node.status !== 'published';

    if (node.type === 'blog_category' && node.status === 'published' && !node.indexable) {
      emptyPublishedCategoryIds.push(node.id);
    }

    let orphanClassification: OrphanClassification = 'none';
    if (node.status === 'published') {
      if (totalIn === 0) {
        orphanClassification = 'absolute_orphan';
      } else if (!excluded && node.type === 'blog_article' && edIn === 0 && edOut === 0) {
        orphanClassification = 'thematic_isolation';
      } else if (!excluded && node.type === 'blog_article' && edIn === 0) {
        orphanClassification = 'editorial_orphan';
      }
    }

    nodeMetrics[node.id] = {
      nodeId: node.id,
      path: node.path,
      type: node.type,
      status: node.status,
      indexable: node.indexable,
      totalInbound: totalIn,
      totalOutbound: totalOut,
      editorialInbound: edIn,
      editorialOutbound: edOut,
      structuralInbound: structIn,
      orphanClassification,
      excludedFromEditorialOrphanCheck: excluded,
    };
  }

  // Componentes conexos sobre nodos publicados (sin globalNav) para detectar silos
  const visited = new Set<string>();
  const disconnectedGroups: string[][] = [];

  for (const nodeId of undirected.keys()) {
    if (visited.has(nodeId)) continue;
    const component: string[] = [];
    const stack = [nodeId];
    visited.add(nodeId);

    while (stack.length > 0) {
      const current = stack.pop()!;
      component.push(current);
      const neighbors = undirected.get(current);
      if (!neighbors) continue;
      for (const n of neighbors) {
        if (!visited.has(n)) {
          visited.add(n);
          stack.push(n);
        }
      }
    }

    disconnectedGroups.push(component.sort());
  }

  disconnectedGroups.sort((a, b) => b.length - a.length);

  return {
    nodeCount: inventory.nodes.length,
    declaredEdgeCount: activeEdges.length,
    disconnectedGroups,
    emptyPublishedCategoryIds,
    nodeMetrics,
  };
}

/**
 * Motor determinista principal de la Etapa 3C (`Link Rules Engine`).
 * Evalúa exclusivamente `Site Inventory` (3A) y `Link Registry` (3B).
 * No modifica archivos, no lee `dist/*.html` y no depende de IA ni servicios externos.
 */
export function evaluateLinkRules(
  inventory: SiteInventoryResult = buildSiteInventory(),
  registry: LinkRegistryResult = buildLinkRegistry(inventory)
): LinkRulesEvaluationResult {
  const violations: RuleViolation[] = [];
  const seenEdgeTuples = new Set<string>();

  // 1. Validar enlaces globales (exentos del tope editorial de 4)
  for (const gnav of registry.globalNav) {
    const target = inventory.byId[gnav.targetId];
    if (!target) {
      violations.push({
        ruleId: 'GLOBAL_NAV_TARGET_MISSING',
        severity: 'error',
        message: `El enlace global "${gnav.id}" apunta a un nodo inexistente: "${gnav.targetId}".`,
        targetId: gnav.targetId,
        edgeId: gnav.id,
        relationType: 'global_nav',
        placement: gnav.placement,
      });
      continue;
    }

    if (!isEligibleStructuralTarget(target)) {
      violations.push({
        ruleId: 'GLOBAL_NAV_TARGET_NOT_STRUCTURAL',
        severity: 'error',
        message: `El enlace global "${gnav.id}" apunta a un destino no elegible estructuralmente: "${target.path}".`,
        targetId: target.id,
        edgeId: gnav.id,
        relationType: 'global_nav',
        placement: gnav.placement,
      });
    }
  }

  // 2. Validar aristas del Link Registry
  let unvalidatedDeclaredCount = 0;

  for (const edge of registry.edges) {
    if (edge.status === 'archived' || edge.status === 'proposed') {
      continue;
    }

    if (edge.status === 'declared' && edge.lastValidatedAt === null) {
      unvalidatedDeclaredCount += 1;
    }

    const tupleKey = `${edge.sourceId}|${edge.targetId}|${edge.relationType}|${edge.placement}`;
    if (seenEdgeTuples.has(tupleKey)) {
      violations.push({
        ruleId: 'DUPLICATE_REGISTRY_EDGE',
        severity: 'error',
        message: `Relación duplicada en el registro: ${tupleKey}.`,
        sourceId: edge.sourceId,
        targetId: edge.targetId,
        edgeId: edge.id,
        relationType: edge.relationType,
        placement: edge.placement,
      });
    }
    seenEdgeTuples.add(tupleKey);

    const source = inventory.byId[edge.sourceId];
    const target = inventory.byId[edge.targetId];

    if (!source) {
      violations.push({
        ruleId: 'MISSING_SOURCE_NODE',
        severity: 'error',
        message: `Origen inexistente en inventario: "${edge.sourceId}".`,
        sourceId: edge.sourceId,
        edgeId: edge.id,
        relationType: edge.relationType,
        placement: edge.placement,
      });
      continue;
    }

    if (!target) {
      violations.push({
        ruleId: 'MISSING_TARGET_NODE',
        severity: 'error',
        message: `Destino inexistente en inventario: "${edge.targetId}".`,
        sourceId: edge.sourceId,
        targetId: edge.targetId,
        edgeId: edge.id,
        relationType: edge.relationType,
        placement: edge.placement,
      });
      continue;
    }

    // Elegibilidad editorial estricta (draft, in_review, archived, categorías vacías)
    if (EDITORIAL_RELATION_TYPES.has(edge.relationType) && !isEligibleEditorialTarget(target)) {
      violations.push({
        ruleId:
          target.status !== 'published'
            ? 'EDITORIAL_LINK_TO_UNPUBLISHED'
            : 'EDITORIAL_LINK_TO_INELIGIBLE_TARGET',
        severity: 'error',
        message: `Enlace editorial "${edge.relationType}" desde "${source.path}" hacia destino no elegible "${target.path}" (status=${target.status}, editorial=${target.allowsEditorialRecommendation}).`,
        sourceId: source.id,
        targetId: target.id,
        edgeId: edge.id,
        relationType: edge.relationType,
        placement: edge.placement,
      });
      continue;
    }

    // Compatibilidad de tipos de página vs relación
    const compatError = checkRelationCompatibility(source, target, edge);
    if (compatError) {
      violations.push({
        ruleId: 'INCOMPATIBLE_RELATION_TYPE',
        severity: 'error',
        message: compatError,
        sourceId: source.id,
        targetId: target.id,
        edgeId: edge.id,
        relationType: edge.relationType,
        placement: edge.placement,
      });
    }

    // Calidad de anchor text (sin forzar coincidencia exacta)
    const anchorCheck = isGenericOrEmptyAnchor(edge.anchorText);
    if (anchorCheck === 'empty') {
      violations.push({
        ruleId: 'EMPTY_ANCHOR_TEXT',
        severity: 'warning',
        message: `Anchor vacío en enlace "${edge.id}" (${source.path} -> ${target.path}).`,
        sourceId: source.id,
        targetId: target.id,
        edgeId: edge.id,
        relationType: edge.relationType,
        placement: edge.placement,
      });
    } else if (anchorCheck === 'generic') {
      violations.push({
        ruleId: 'GENERIC_ANCHOR_TEXT',
        severity: 'warning',
        message: `Anchor poco descriptivo "${edge.anchorText}" en enlace "${edge.id}".`,
        sourceId: source.id,
        targetId: target.id,
        edgeId: edge.id,
        relationType: edge.relationType,
        placement: edge.placement,
      });
    }
  }

  // 3. Presupuesto editorial de cada artículo publicado (máximo 4 destinos únicos)
  const articleBudgets: Record<string, ArticleEditorialBudget> = {};
  for (const node of inventory.nodes) {
    if (node.type !== 'blog_article' || node.status !== 'published') continue;

    const budget = evaluateArticleEditorialBudget(node.id, registry.edges);
    articleBudgets[node.id] = budget;

    if (budget.exceedsLimit) {
      violations.push({
        ruleId: 'ARTICLE_EDITORIAL_BUDGET_EXCEEDED',
        severity: 'warning',
        message: `El artículo "${node.path}" supera el máximo de ${budget.maxAllowed} destinos editoriales únicos (actual: ${budget.uniqueEditorialTargetIds.length}).`,
        sourceId: node.id,
      });
    }

    if (budget.duplicateTargetIds.length > 0) {
      for (const dupTargetId of budget.duplicateTargetIds) {
        violations.push({
          ruleId: 'DUPLICATE_EDITORIAL_DESTINATION',
          severity: 'warning',
          message: `El artículo "${node.path}" repite el destino editorial "${dupTargetId}" en múltiples enlaces/bloques.`,
          sourceId: node.id,
          targetId: dupTargetId,
        });
      }
    }

    if (budget.uniqueEditorialTargetIds.length === 0) {
      violations.push({
        ruleId: 'ARTICLE_WITHOUT_EDITORIAL_OUTBOUND',
        severity: 'opportunity',
        message: `El artículo publicado "${node.path}" no tiene enlaces editoriales salientes registrados todavía (no se inventan destinos).`,
        sourceId: node.id,
      });
    }
  }

  // 4. Grafo de conectividad, huérfanas y categorías vacías
  const graph = buildDirectedGraphSummary(inventory, registry);

  for (const catId of graph.emptyPublishedCategoryIds) {
    const catNode = inventory.byId[catId];
    violations.push({
      ruleId: 'EMPTY_PUBLISHED_CATEGORY',
      severity: 'observation',
      message: `Categoría editorial publicada sin artículos: "${catNode.path}" (noindex, follow; válida solo para navegación estructural).`,
      sourceId: catNode.id,
    });
  }

  for (const metric of Object.values(graph.nodeMetrics)) {
    if (metric.orphanClassification === 'absolute_orphan') {
      violations.push({
        ruleId: 'ABSOLUTE_ORPHAN_PAGE',
        severity: 'warning',
        message: `Página publicada sin enlaces entrantes registrados: "${metric.path}".`,
        sourceId: metric.nodeId,
      });
    } else if (metric.orphanClassification === 'editorial_orphan') {
      violations.push({
        ruleId: 'EDITORIAL_ORPHAN_PAGE',
        severity: 'opportunity',
        message: `Artículo publicado sin enlaces editoriales entrantes registrados: "${metric.path}".`,
        sourceId: metric.nodeId,
      });
    }
  }

  if (graph.disconnectedGroups.length > 1) {
    violations.push({
      ruleId: 'DISCONNECTED_CONTENT_GROUPS',
      severity: 'opportunity',
      message: `Se detectan ${graph.disconnectedGroups.length} grupos de páginas publicados desconectados en el registro declarativo (sin contar navegación global).`,
    });
  }

  // 5. Separación estricta entre declared y detected (HTML real se valida en Etapa 3D)
  if (unvalidatedDeclaredCount > 0) {
    violations.push({
      ruleId: 'DECLARED_NOT_YET_HTML_VERIFIED',
      severity: 'observation',
      message: `${unvalidatedDeclaredCount} relaciones declaradas tienen lastValidatedAt=null; su presencia real en dist/*.html se verificará en la Etapa 3D.`,
    });
  }

  const summary = {
    errorCount: violations.filter((v) => v.severity === 'error').length,
    warningCount: violations.filter((v) => v.severity === 'warning').length,
    opportunityCount: violations.filter((v) => v.severity === 'opportunity').length,
    observationCount: violations.filter((v) => v.severity === 'observation').length,
  };

  return {
    evaluatedAt: RULES_ENGINE_DATE,
    valid: summary.errorCount === 0,
    summary,
    violations,
    articleBudgets,
    graph,
  };
}
