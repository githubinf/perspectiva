import {
  isSafeInternalInlineHref,
  type BlogArticle,
  type BlogInlineInternalLinkSegment,
} from '../blog/types.ts';
import { validateBlogArticle } from '../blog/validation.ts';
import { buildSiteInventory, normalizeInventoryPath } from './siteInventory.ts';
import { buildLinkRegistry } from './linkRegistry.ts';
import {
  checkRelationCompatibility,
  evaluateArticleEditorialBudget,
  isEligibleEditorialTarget,
  isGenericOrEmptyAnchor,
} from './linkRulesEngine.ts';
import {
  INTERNAL_LINKING_POLICY,
  type ArticleEditorialBudget,
  type InternalLinkEdge,
  type InternalPageNode,
  type LinkRegistryResult,
  type SiteInventoryResult,
} from './types.ts';

export interface ExtractedInlineLink {
  blockIndex: number;
  segmentIndex: number;
  segment: BlogInlineInternalLinkSegment;
  normalizedTargetPath: string;
  targetNode: InternalPageNode | null;
}

export interface InlineLinkValidationIssue {
  level: 'error' | 'warning';
  code: string;
  message: string;
  blockIndex?: number;
  segmentId?: string;
  targetPath?: string;
}

export interface InlineLinksValidationResult {
  articleId: string;
  articlePath: string;
  valid: boolean;
  issues: InlineLinkValidationIssue[];
  extractedInlineLinks: ExtractedInlineLink[];
  relatedDestinations: Array<{ slug: string; nodeId: string | null; path: string }>;
  /** Presupuesto editorial combinado calculado directamente por el motor 3C. */
  budget: ArticleEditorialBudget;
  /** Edges en memoria (cuerpo + relacionados + autor estructural exento) evaluados por 3C. */
  evaluatedEdges: InternalLinkEdge[];
  structuralExemptNote: string;
}

export interface ValidateInlineLinksContext {
  inventory?: SiteInventoryResult;
  registry?: LinkRegistryResult;
  maxEditorialDestinations?: number;
}

/**
 * Extrae todos los fragmentos enlazados (`type: 'link'`) definidos en los bloques
 * de párrafo de un artículo sin modificar el contenido original.
 */
export function extractInlineLinksFromArticle(
  article: BlogArticle,
  inventory: SiteInventoryResult = buildSiteInventory()
): ExtractedInlineLink[] {
  const results: ExtractedInlineLink[] = [];
  article.content.forEach((block, blockIndex) => {
    if (block.type !== 'paragraph' || !Array.isArray(block.segments)) return;
    block.segments.forEach((segment, segmentIndex) => {
      if (segment.type !== 'link') return;
      const normalizedTargetPath = normalizeInventoryPath(segment.targetPath);
      results.push({
        blockIndex,
        segmentIndex,
        segment,
        normalizedTargetPath,
        targetNode: inventory.byPath[normalizedTargetPath] ?? null,
      });
    });
  });
  return results;
}

/**
 * Convierte enlaces contextuales inline, `relatedArticleSlugs` y la firma estructural
 * de autoría en `InternalLinkEdge[]` para evaluarlos directamente con el motor 3C.
 */
export function extractCombinedEditorialLinksForArticle(
  article: BlogArticle,
  inventory: SiteInventoryResult = buildSiteInventory()
): {
  edges: InternalLinkEdge[];
  inlineLinks: ExtractedInlineLink[];
  relatedDestinations: Array<{ slug: string; nodeId: string | null; path: string }>;
} {
  const inlineLinks = extractInlineLinksFromArticle(article, inventory);
  const edges: InternalLinkEdge[] = [];
  const sourceNodeId = inventory.byPath[normalizeInventoryPath(article.path)]?.id ?? article.id;

  // 1. Enlaces contextuales inline dentro del cuerpo (consumen presupuesto editorial)
  for (const item of inlineLinks) {
    const relationType = item.segment.relationType ?? 'editorial_contextual';
    const targetId = item.targetNode?.id ?? item.normalizedTargetPath;
    edges.push({
      id: `inline-${article.id}-${item.segment.id || `${item.blockIndex}-${item.segmentIndex}`}`,
      sourceId: sourceNodeId,
      targetId,
      relationType,
      placement: 'body',
      anchorText: item.segment.anchorText,
      status: 'declared',
      editorialReason: 'Enlace contextual inline en párrafo del artículo (Etapa 3F).',
      createdAt: inventory.generatedAt,
      lastValidatedAt: null,
    });
  }

  // 2. Artículos relacionados declarados (comparten el MISMO presupuesto de 4 con el cuerpo)
  const relatedDestinations: Array<{ slug: string; nodeId: string | null; path: string }> = [];
  for (const slug of article.relatedArticleSlugs) {
    const relPath = `/blog/articulo/${slug}/`;
    const targetNode = inventory.byPath[relPath] ?? null;
    relatedDestinations.push({
      slug,
      nodeId: targetNode?.id ?? null,
      path: relPath,
    });

    edges.push({
      id: `related-${article.id}-to-${targetNode?.id ?? slug}`,
      sourceId: sourceNodeId,
      targetId: targetNode?.id ?? relPath,
      relationType: 'editorial_related',
      placement: 'related_block',
      anchorText: targetNode?.title ?? slug,
      status: 'declared',
      editorialReason: 'Artículo relacionado declarado en relatedArticleSlugs.',
      createdAt: inventory.generatedAt,
      lastValidatedAt: null,
    });
  }

  // 3. Firma de autoría estructural (EXENTA del límite de 4 según política confirmada)
  const aboutNode = inventory.byPath[INTERNAL_LINKING_POLICY.authorInternalPath];
  if (aboutNode && article.author?.url) {
    edges.push({
      id: `author-${article.id}-to-${aboutNode.id}`,
      sourceId: sourceNodeId,
      targetId: aboutNode.id,
      relationType: 'author_reference',
      placement: 'body',
      anchorText: article.author.name,
      status: 'declared',
      editorialReason: 'Firma fija estructural de autoría (no consume presupuesto editorial).',
      createdAt: inventory.generatedAt,
      lastValidatedAt: null,
    });
  }

  return { edges, inlineLinks, relatedDestinations };
}

/**
 * Valida todos los enlaces contextuales inline de un artículo reutilizando
 * directamente Site Inventory (3A), Link Registry (3B) y Link Rules Engine (3C).
 * No duplica reglas de elegibilidad ni modifica `linkRulesEngine.ts`.
 */
export function validateArticleInlineLinks(
  article: BlogArticle,
  context: ValidateInlineLinksContext = {}
): InlineLinksValidationResult {
  const inventory = context.inventory ?? buildSiteInventory();
  // Garantiza compatibilidad directa con 3B Link Registry
  const _registry = context.registry ?? buildLinkRegistry(inventory);
  void _registry;

  const maxAllowed =
    context.maxEditorialDestinations ?? INTERNAL_LINKING_POLICY.maxEditorialDestinationsPerArticle;

  const issues: InlineLinkValidationIssue[] = [];

  // 1. Validar sintaxis y seguridad de bloques usando blog/validation.ts
  const syntaxValidation = validateBlogArticle(article);
  for (const vIssue of syntaxValidation.issues) {
    if (
      vIssue.code === 'EMPTY_PARAGRAPH_SEGMENTS' ||
      vIssue.code === 'EMPTY_INLINE_LINK_ID' ||
      vIssue.code === 'EMPTY_INLINE_LINK_ANCHOR' ||
      vIssue.code === 'UNSAFE_INLINE_LINK_TARGET'
    ) {
      issues.push({
        level: vIssue.level,
        code: vIssue.code,
        message: vIssue.message,
      });
    }
  }

  const normalizedArticlePath = normalizeInventoryPath(article.path);
  const sourceNode: InternalPageNode =
    inventory.byPath[normalizedArticlePath] ?? {
      id: article.id,
      path: normalizedArticlePath,
      canonicalUrl: null,
      title: article.title,
      type: 'blog_article',
      section: 'Blog editorial',
      status: article.status,
      indexable: false,
      robotsContent: 'noindex, nofollow',
      inSitemap: false,
      allowsStructuralLinks: false,
      allowsEditorialRecommendation: false,
      editorialCategories: [article.categorySlug],
      commercialCategories: [],
      primaryTopic: article.title,
      secondaryTopics: [],
      keywords: [...article.tags],
      architecturalPriority: 'supporting',
      parentId: article.categoryId,
      relatedTopicIds: [],
      sourceFile: 'blog/types.ts',
      lastAuditDate: inventory.generatedAt,
    };

  const { edges, inlineLinks, relatedDestinations } = extractCombinedEditorialLinksForArticle(
    article,
    inventory
  );

  const seenLinkIds = new Set<string>();
  const seenBodyTargetPaths = new Set<string>();
  const relatedTargetPathSet = new Set(relatedDestinations.map((r) => r.path));

  for (const item of inlineLinks) {
    const { segment, blockIndex, normalizedTargetPath, targetNode } = item;

    if (segment.id.trim()) {
      if (seenLinkIds.has(segment.id)) {
        issues.push({
          level: 'error',
          code: 'DUPLICATE_INLINE_LINK_ID',
          message: `ID de fragmento enlazado duplicado: "${segment.id}".`,
          blockIndex,
          segmentId: segment.id,
          targetPath: normalizedTargetPath,
        });
      }
      seenLinkIds.add(segment.id);
    }

    // Seguridad de URL (ya comprobada por blog/validation.ts; impedir continuar con URL insegura)
    if (!isSafeInternalInlineHref(segment.targetPath)) {
      continue;
    }

    // Anchor vacío o genérico usando 3C
    const anchorCheck = isGenericOrEmptyAnchor(segment.anchorText);
    if (anchorCheck === 'empty') {
      issues.push({
        level: 'error',
        code: 'EMPTY_INLINE_LINK_ANCHOR',
        message: `El enlace inline "${segment.id}" tiene el anchor vacío.`,
        blockIndex,
        segmentId: segment.id,
        targetPath: normalizedTargetPath,
      });
    } else if (anchorCheck === 'generic') {
      issues.push({
        level: 'error',
        code: 'GENERIC_INLINE_LINK_ANCHOR',
        message: `El anchor "${segment.anchorText}" del enlace "${segment.id}" es demasiado genérico.`,
        blockIndex,
        segmentId: segment.id,
        targetPath: normalizedTargetPath,
      });
    }

    // Autoenlace (comprobado contra ruta actual y regla 3C)
    if (normalizedTargetPath === normalizedArticlePath) {
      issues.push({
        level: 'error',
        code: 'SELF_INLINE_LINK',
        message: `Autoenlace contextual no permitido desde "${normalizedArticlePath}" hacia sí misma.`,
        blockIndex,
        segmentId: segment.id,
        targetPath: normalizedTargetPath,
      });
      continue;
    }

    // Existencia en el inventario 3A
    if (!targetNode) {
      issues.push({
        level: 'error',
        code: 'MISSING_INLINE_TARGET',
        message: `El destino "${segment.targetPath}" (normalizado: "${normalizedTargetPath}") no existe en Site Inventory (3A).`,
        blockIndex,
        segmentId: segment.id,
        targetPath: normalizedTargetPath,
      });
      continue;
    }

    // Estado de publicación
    if (targetNode.status === 'draft' || targetNode.status === 'in_review') {
      issues.push({
        level: 'error',
        code: targetNode.status === 'draft' ? 'DRAFT_INLINE_TARGET' : 'IN_REVIEW_INLINE_TARGET',
        message: `No se permite enlazar un destino en estado "${targetNode.status}": "${targetNode.path}".`,
        blockIndex,
        segmentId: segment.id,
        targetPath: targetNode.path,
      });
      continue;
    }
    if (targetNode.status === 'archived') {
      issues.push({
        level: 'error',
        code: 'ARCHIVED_INLINE_TARGET',
        message: `No se permite enlazar un destino archivado: "${targetNode.path}".`,
        blockIndex,
        segmentId: segment.id,
        targetPath: targetNode.path,
      });
      continue;
    }

    // Elegibilidad editorial estricta de 3C
    if (!isEligibleEditorialTarget(targetNode)) {
      issues.push({
        level: 'error',
        code: 'INELIGIBLE_INLINE_TARGET',
        message: `El destino "${targetNode.path}" no es elegible para recomendación editorial según 3C.`,
        blockIndex,
        segmentId: segment.id,
        targetPath: targetNode.path,
      });
      continue;
    }

    // Compatibilidad de tipo de relación según 3C
    const relationType = segment.relationType ?? 'editorial_contextual';
    const compatErr = checkRelationCompatibility(sourceNode, targetNode, { relationType });
    if (compatErr) {
      issues.push({
        level: 'error',
        code: 'INCOMPATIBLE_INLINE_RELATION',
        message: compatErr,
        blockIndex,
        segmentId: segment.id,
        targetPath: targetNode.path,
      });
    }

    // Duplicados dentro del propio cuerpo
    if (seenBodyTargetPaths.has(targetNode.path)) {
      issues.push({
        level: 'error',
        code: 'DUPLICATE_INLINE_TARGET',
        message: `Destino contextual repetido dentro del cuerpo del artículo: "${targetNode.path}".`,
        blockIndex,
        segmentId: segment.id,
        targetPath: targetNode.path,
      });
    }
    seenBodyTargetPaths.add(targetNode.path);

    // Duplicado entre cuerpo del artículo y relatedArticleSlugs
    if (relatedTargetPathSet.has(targetNode.path)) {
      issues.push({
        level: 'error',
        code: 'DUPLICATE_BODY_AND_RELATED_TARGET',
        message: `La URL "${targetNode.path}" está repetida entre el cuerpo del artículo y el bloque de artículos relacionados.`,
        blockIndex,
        segmentId: segment.id,
        targetPath: targetNode.path,
      });
    }
  }

  // Presupuesto editorial compartido (cuerpo + relacionados + comercial) vía motor 3C
  const budget = evaluateArticleEditorialBudget(sourceNode.id, edges, maxAllowed);
  if (budget.exceedsLimit) {
    issues.push({
      level: 'error',
      code: 'ARTICLE_EDITORIAL_BUDGET_EXCEEDED',
      message: `El artículo "${normalizedArticlePath}" supera el presupuesto compartido de ${budget.maxAllowed} destinos editoriales únicos (actual: ${budget.uniqueEditorialTargetIds.length}).`,
    });
  }

  return {
    articleId: article.id,
    articlePath: normalizedArticlePath,
    valid: issues.every((i) => i.level !== 'error'),
    issues,
    extractedInlineLinks: inlineLinks,
    relatedDestinations,
    budget,
    evaluatedEdges: edges,
    structuralExemptNote: `La firma de autoría (${INTERNAL_LINKING_POLICY.authorInternalPath}), breadcrumbs, enlaces estructurales y navegación global no consumen ninguno de los ${maxAllowed} espacios editoriales.`,
  };
}
