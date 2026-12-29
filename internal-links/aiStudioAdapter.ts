import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOG_CATEGORIES } from '../blog/categories.ts';
import { BLOG_ARTICLE_INDEX } from '../blog/articles/index.ts';
import {
  getParagraphPlainText,
  type BlogArticle,
  type BlogArticleStatus,
} from '../blog/types.ts';
import { canPublishArticle, validateBlogArticle } from '../blog/validation.ts';
import { buildSiteInventory, normalizeInventoryPath } from './siteInventory.ts';
import { buildLinkRegistry } from './linkRegistry.ts';
import { evaluateLinkRules } from './linkRulesEngine.ts';
import {
  getPublishedBlogArticlesForPreflight,
  runEditorialPreflight,
} from './editorialPreflight.ts';
import {
  validateArticleInlineLinks,
  type InlineLinksValidationResult,
} from './inlineLinksValidator.ts';
import {
  INTERNAL_LINKING_POLICY,
  type EditorialPreflightDecision,
  type EditorialPreflightInput,
  type EditorialPreflightReport,
  type HtmlLinkAuditResult,
  type InternalPageNode,
  type LinkRegistryResult,
  type LinkRulesEvaluationResult,
  type SiteInventoryResult,
} from './types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_AUDIT_SUMMARY_PATH = path.join(__dirname, 'audit-summary.json');

// ---------------------------------------------------------------------------
// Tipos del flujo editorial controlado (Etapa 3G)
// ---------------------------------------------------------------------------

export type WorkflowStage =
  | 'proposal'
  | 'preflight_pending_approval'
  | 'preflight_approved'
  | 'draft_pending_approval'
  | 'draft_approved'
  | 'publish_authorized'
  | 'blocked';

export interface HumanApprovalRecord {
  approved: boolean;
  approvedBy: string | null;
  approvedAt: string | null;
  notes: string | null;
}

/**
 * Estado explícito de las tres aprobaciones humanas obligatorias e independientes.
 * Ninguna transición ocurre automáticamente.
 */
export interface EditorialWorkflowState {
  schemaVersion: '1.0';
  proposalTitle: string | null;
  /** Aprobación humana 1: aprueba el resultado del Editorial Preflight antes de redactar. */
  preflightApproval: HumanApprovalRecord;
  /** Aprobación humana 2: aprueba el artículo redactado y validado antes de preparar publicación. */
  draftApproval: HumanApprovalRecord;
  /** Aprobación humana 3: autoriza expresamente el paso a status: 'published'. */
  publishAuthorization: HumanApprovalRecord;
}

export interface GateCheckResult {
  allowed: boolean;
  currentStage: WorkflowStage;
  targetAction: 'start_drafting' | 'prepare_publication' | 'publish_article';
  reasons: string[];
  requiresHumanAction: true;
}

export interface AuditSummaryDigest {
  sourcePath: string;
  schemaVersion: string;
  distUnchanged: boolean;
  htmlFilesInspected: number;
  totalInternalLinkOccurrences: number;
  bySeverity: HtmlLinkAuditResult['summary']['bySeverity'];
  declaredEdgesFound: number;
  declaredEdgesTotal: number;
  declaredGlobalNavFound: number;
  declaredGlobalNavTotal: number;
  siblingBookLinksNote: string;
  authorReferenceAbsoluteCount: number;
  pendingStatusNote: string;
}

export interface InventorySnapshotArticleSummary {
  id: string;
  slug: string;
  path: string;
  title: string;
  categorySlug: string;
  status: BlogArticleStatus;
  publishedAt: string | null;
  aiAssisted: boolean;
  relatedArticleSlugs: string[];
  tags: string[];
}

export interface InventorySnapshot {
  schemaVersion: '1.0';
  source: 'live_repository_3A_3B_3C';
  generatedAt: string;
  inventoryMeta: {
    inventoryGeneratedAt: string;
    totalNodes: number;
    byStatus: Record<string, number>;
    indexableCount: number;
    inSitemapCount: number;
    editorialEligibleCount: number;
  };
  policy: typeof INTERNAL_LINKING_POLICY;
  editorialCategories: Array<{
    id: string;
    slug: string;
    path: string;
    name: string;
    description: string;
    editorialFocus: string;
    publishedArticleCount: number;
    draftArticleCount: number;
    isEmptyPublished: boolean;
    allowsEditorialRecommendation: boolean;
    indexable: boolean;
  }>;
  articles: {
    published: InventorySnapshotArticleSummary[];
    draft: InventorySnapshotArticleSummary[];
    inReview: InventorySnapshotArticleSummary[];
    archived: InventorySnapshotArticleSummary[];
  };
  commercialHubs: Array<{
    id: string;
    path: string;
    title: string;
    commercialCategories: string[];
    allowsEditorialRecommendation: boolean;
  }>;
  books: Array<{
    id: string;
    path: string;
    title: string;
    commercialCategories: string[];
    allowsEditorialRecommendation: boolean;
    parentId: string | null;
  }>;
  coreAndInstitutionalPages: Array<{
    id: string;
    path: string;
    title: string;
    type: InternalPageNode['type'];
    indexable: boolean;
    allowsEditorialRecommendation: boolean;
    allowsStructuralLinks: boolean;
  }>;
  nonEligibleForEditorialRecommendation: Array<{
    id: string;
    path: string;
    title: string;
    type: InternalPageNode['type'];
    status: InternalPageNode['status'];
    reason: string;
  }>;
  registrySummary: {
    registryGeneratedAt: string;
    globalNavCount: number;
    declaredEdgesCount: number;
    proposedEdgesCount: number;
    approvedEdgesCount: number;
    archivedEdgesCount: number;
    pendingDataSources: string[];
  };
  rulesBaselineSummary: {
    evaluatedAt: string;
    valid: boolean;
    summary: LinkRulesEvaluationResult['summary'];
  };
  audit3DDigest: AuditSummaryDigest | null;
  explicitLimitations: string[];
}

export interface WorkflowPreflightPackage {
  schemaVersion: '1.0';
  executionSource: 'local_deterministic_3A_3B_3C_3E';
  /** Datos estrictamente verificados contra el repositorio local. */
  verifiedInventoryFacts: {
    inventoryGeneratedAt: string;
    registryGeneratedAt: string;
    rulesEvaluatedAt: string;
    publishedArticlesCount: number;
    draftArticlesExcludedCount: number;
    editorialCategoriesCount: number;
    booksCount: number;
    commercialHubsCount: number;
    maxEditorialDestinationsPerArticle: number;
    authorBylineExemptPath: string;
    audit3DDigest: AuditSummaryDigest | null;
  };
  /** Salida real e inalterada del motor runEditorialPreflight() (Etapa 3E). */
  preflightReport: EditorialPreflightReport;
  /** Separación explícita para impedir confundir datos verificados con propuestas de IA. */
  classificationNotice: {
    verifiedDataFields: string[];
    editorialProposalFields: string[];
    searchConsoleDataAvailable: false;
    seoVolumeDataAvailable: false;
  };
  workflowGateStatus: GateCheckResult;
  nextRequiredHumanApproval: 'preflight_approval' | 'revise_proposal_before_approval';
}

export interface ArticleStructureIssue {
  level: 'error' | 'warning';
  code: string;
  field: string;
  message: string;
}

export interface DraftArticleValidationReport {
  schemaVersion: '1.0';
  articleId: string;
  articleSlug: string;
  articlePath: string;
  sourceStatus: BlogArticleStatus;
  /** Validación general de esquema/bloques de blog/validation.ts */
  editorialValidation: {
    valid: boolean;
    issues: ReturnType<typeof validateBlogArticle>['issues'];
  };
  /** Validación de enlaces inline + relatedArticleSlugs + presupuesto compartido 3C (Etapa 3F) */
  inlineLinksValidation: InlineLinksValidationResult;
  /** Comprobaciones de estructura editorial (jerarquía de encabezados, metadatos SEO, autoría relativa) */
  structureChecks: {
    valid: boolean;
    headingCount: { h2: number; h3: number };
    paragraphCount: number;
    inlineLinksCount: number;
    estimatedWordCount: number;
    issues: ArticleStructureIssue[];
  };
  /** Comprobación de preparación de publicación (nunca cambia status ni publica automáticamente) */
  publishReadiness: {
    readyToPublishWithExplicitAuth: boolean;
    canPublishResult: ReturnType<typeof canPublishArticle> | null;
    note: string;
  };
  /** Validación integral previa a la aprobación final del artículo redactado */
  overallValidForDraftReview: boolean;
  /** Estado de las compuertas humanas */
  draftApprovalGate: GateCheckResult;
  publishGate: GateCheckResult;
  /** Garantía de no mutación */
  articleAutoModified: false;
  autoPublished: false;
}

// ---------------------------------------------------------------------------
// Helpers de las 3 aprobaciones humanas
// ---------------------------------------------------------------------------

function emptyApproval(): HumanApprovalRecord {
  return {
    approved: false,
    approvedBy: null,
    approvedAt: null,
    notes: null,
  };
}

function isValidIsoTimestamp(raw: string | null | undefined): boolean {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return false;
  return Number.isFinite(Date.parse(trimmed));
}

function normalizeApproval(record: {
  approvedBy: string;
  approvedAt: string;
  notes?: string;
}): HumanApprovalRecord {
  const approver = record.approvedBy?.trim() ?? '';
  if (!approver) {
    throw new Error('Toda aprobación humana requiere identificar a la persona revisora (approvedBy).');
  }
  if (!isValidIsoTimestamp(record.approvedAt)) {
    throw new Error(`Toda aprobación humana requiere una fecha ISO válida (approvedAt): "${record.approvedAt}".`);
  }
  return {
    approved: true,
    approvedBy: approver,
    approvedAt: record.approvedAt.trim(),
    notes: record.notes?.trim() || null,
  };
}

export function createInitialWorkflowState(proposalTitle?: string): EditorialWorkflowState {
  return {
    schemaVersion: '1.0',
    proposalTitle: proposalTitle?.trim() || null,
    preflightApproval: emptyApproval(),
    draftApproval: emptyApproval(),
    publishAuthorization: emptyApproval(),
  };
}

/**
 * Registra la Aprobación Humana 1 (Editorial Preflight).
 * Invalida aprobaciones posteriores si ya existían para evitar arrastres indebidos.
 */
export function recordPreflightApproval(
  state: EditorialWorkflowState,
  approval: { approvedBy: string; approvedAt: string; notes?: string }
): EditorialWorkflowState {
  return {
    ...state,
    preflightApproval: normalizeApproval(approval),
    draftApproval: emptyApproval(),
    publishAuthorization: emptyApproval(),
  };
}

/**
 * Registra la Aprobación Humana 2 (Artículo terminado).
 * Exige que la Aprobación Humana 1 esté concedida previamente.
 */
export function recordDraftApproval(
  state: EditorialWorkflowState,
  approval: { approvedBy: string; approvedAt: string; notes?: string }
): EditorialWorkflowState {
  if (!state.preflightApproval.approved) {
    throw new Error(
      'No se puede registrar la aprobación del artículo terminado sin haber aprobado antes el Editorial Preflight.'
    );
  }
  return {
    ...state,
    draftApproval: normalizeApproval(approval),
    publishAuthorization: emptyApproval(),
  };
}

/**
 * Registra la Aprobación Humana 3 (Autorización explícita de publicación).
 * Exige que tanto el Preflight como el artículo terminado hayan sido aprobados por un humano.
 */
export function recordPublishAuthorization(
  state: EditorialWorkflowState,
  approval: { approvedBy: string; approvedAt: string; notes?: string }
): EditorialWorkflowState {
  if (!state.preflightApproval.approved) {
    throw new Error(
      'No se puede autorizar la publicación sin la aprobación previa del Editorial Preflight.'
    );
  }
  if (!state.draftApproval.approved) {
    throw new Error(
      'No se puede autorizar la publicación sin la aprobación previa del artículo terminado.'
    );
  }
  return {
    ...state,
    publishAuthorization: normalizeApproval(approval),
  };
}

export function getWorkflowStage(state: EditorialWorkflowState): WorkflowStage {
  if (state.publishAuthorization.approved && state.draftApproval.approved && state.preflightApproval.approved) {
    return 'publish_authorized';
  }
  if (state.draftApproval.approved && state.preflightApproval.approved) {
    return 'draft_approved';
  }
  if (state.preflightApproval.approved) {
    return 'preflight_approved';
  }
  return state.proposalTitle ? 'preflight_pending_approval' : 'proposal';
}

/**
 * Compuerta 1: bloquea el inicio de la redacción hasta contar con aprobación humana del Preflight.
 */
export function assertCanProceedToDrafting(
  state: EditorialWorkflowState,
  preflightDecision?: EditorialPreflightDecision
): GateCheckResult {
  const reasons: string[] = [];
  if (!state.preflightApproval.approved) {
    reasons.push(
      'Falta la Aprobación Humana 1: el Editorial Preflight no ha sido aprobado expresamente.'
    );
  }
  if (preflightDecision === 'insufficient_information') {
    reasons.push(
      'El Editorial Preflight devolvió "insufficient_information"; deben completarse los datos faltantes antes de redactar.'
    );
  }
  if (preflightDecision === 'possible_overlap') {
    reasons.push(
      'El Editorial Preflight devolvió "possible_overlap"; requiere decisión editorial expresa (reformular, ampliar existente o justificar diferenciación).'
    );
  }
  if (preflightDecision === 'needs_revision') {
    reasons.push(
      'El Editorial Preflight devolvió "needs_revision"; corrige las observaciones antes de redactar.'
    );
  }
  const allowed = reasons.length === 0;
  return {
    allowed,
    currentStage: allowed ? getWorkflowStage(state) : 'blocked',
    targetAction: 'start_drafting',
    reasons,
    requiresHumanAction: true,
  };
}

/**
 * Compuerta 2: bloquea preparar la publicación si falta la aprobación del artículo terminado
 * o si las validaciones técnicas fallan.
 */
export function assertCanProceedToPublishPrep(
  state: EditorialWorkflowState,
  validationValid?: boolean
): GateCheckResult {
  const reasons: string[] = [];
  if (!state.preflightApproval.approved) {
    reasons.push('Falta la Aprobación Humana 1 (Editorial Preflight).');
  }
  if (!state.draftApproval.approved) {
    reasons.push(
      'Falta la Aprobación Humana 2: el artículo terminado no ha sido aprobado expresamente.'
    );
  }
  if (validationValid === false) {
    reasons.push(
      'El artículo presenta errores en la validación técnica/editorial (blog/validation.ts, Etapa 3F o estructura).'
    );
  }
  const allowed = reasons.length === 0;
  return {
    allowed,
    currentStage: allowed ? getWorkflowStage(state) : 'blocked',
    targetAction: 'prepare_publication',
    reasons,
    requiresHumanAction: true,
  };
}

/**
 * Compuerta 3: bloquea el paso a `status: 'published'` sin las 3 aprobaciones humanas
 * y sin superar `canPublishArticle()` cuando se aporta el artículo.
 */
export function assertCanPublish(
  state: EditorialWorkflowState,
  article?: BlogArticle
): GateCheckResult {
  const reasons: string[] = [];
  if (!state.preflightApproval.approved) {
    reasons.push('Falta la Aprobación Humana 1 (Editorial Preflight).');
  }
  if (!state.draftApproval.approved) {
    reasons.push('Falta la Aprobación Humana 2 (artículo terminado).');
  }
  if (!state.publishAuthorization.approved) {
    reasons.push(
      'Falta la Aprobación Humana 3: no existe autorización expresa para cambiar el estado a "published".'
    );
  }

  if (article) {
    const canPub = canPublishArticle(article, {
      confirmedByHuman: state.publishAuthorization.approved,
      publishedAt: state.publishAuthorization.approvedAt ?? '',
      reviewedBy:
        state.draftApproval.approvedBy ?? state.publishAuthorization.approvedBy ?? undefined,
    });
    if (!canPub.valid) {
      for (const issue of canPub.issues) {
        if (issue.level === 'error') {
          reasons.push(`[${issue.code}] ${issue.message}`);
        }
      }
    }
  }

  const allowed = reasons.length === 0;
  return {
    allowed,
    currentStage: allowed ? getWorkflowStage(state) : 'blocked',
    targetAction: 'publish_article',
    reasons,
    requiresHumanAction: true,
  };
}

// ---------------------------------------------------------------------------
// Carga segura del resumen 3D (solo lectura, sin modificar dist/ ni audit-summary.json)
// ---------------------------------------------------------------------------

export function buildAuditDigestFromResult(
  audit: HtmlLinkAuditResult,
  sourcePath: string
): AuditSummaryDigest {
  return {
    sourcePath,
    schemaVersion: audit.schemaVersion,
    distUnchanged: audit.distUnchanged,
    htmlFilesInspected: audit.summary.htmlFilesInspected,
    totalInternalLinkOccurrences: audit.summary.totalInternalLinkOccurrences,
    bySeverity: audit.summary.bySeverity,
    declaredEdgesFound: audit.summary.declaredEdgesFound,
    declaredEdgesTotal: audit.summary.declaredEdgesTotal,
    declaredGlobalNavFound: audit.summary.declaredGlobalNavFound,
    declaredGlobalNavTotal: audit.summary.declaredGlobalNavTotal,
    siblingBookLinksNote:
      'Los enlaces entre fichas de libros (sibling_book) siguen declarados en vistas JSX y auditados como "detected" en 3D.',
    authorReferenceAbsoluteCount: audit.summary.absoluteInternalLinksCount,
    pendingStatusNote:
      'Los registros detectados en HTML mantienen status "detected" y nunca se promueven automáticamente a "approved".',
  };
}

export function loadAuditSummaryIfPresent(
  auditSummaryPath: string = DEFAULT_AUDIT_SUMMARY_PATH
): AuditSummaryDigest | null {
  try {
    if (!fs.existsSync(auditSummaryPath)) return null;
    const raw = fs.readFileSync(auditSummaryPath, 'utf8');
    const parsed = JSON.parse(raw) as Partial<HtmlLinkAuditResult>;
    if (!parsed.summary || typeof parsed.summary.htmlFilesInspected !== 'number') {
      return null;
    }
    const relPath = path.relative(path.dirname(__dirname), auditSummaryPath).replace(/\\/g, '/');
    return {
      sourcePath: relPath || 'internal-links/audit-summary.json',
      schemaVersion: parsed.schemaVersion ?? '1.0',
      distUnchanged: Boolean(parsed.distUnchanged),
      htmlFilesInspected: parsed.summary.htmlFilesInspected,
      totalInternalLinkOccurrences: parsed.summary.totalInternalLinkOccurrences ?? 0,
      bySeverity: parsed.summary.bySeverity,
      declaredEdgesFound: parsed.summary.declaredEdgesFound ?? 0,
      declaredEdgesTotal: parsed.summary.declaredEdgesTotal ?? 0,
      declaredGlobalNavFound: parsed.summary.declaredGlobalNavFound ?? 0,
      declaredGlobalNavTotal: parsed.summary.declaredGlobalNavTotal ?? 0,
      siblingBookLinksNote:
        'Los enlaces entre fichas de libros (sibling_book) viven en las 23 vistas JSX y se contrastan como "detected" en 3D.',
      authorReferenceAbsoluteCount: parsed.summary.absoluteInternalLinksCount ?? 0,
      pendingStatusNote:
        'Los enlaces detectados en HTML mantienen status "detected" y nunca se promueven automáticamente a "approved".',
    };
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// 1. Snapshot vivo del inventario (3A + 3B + 3C + digest 3D opcional)
// ---------------------------------------------------------------------------

function summarizeNodeForSnapshot(article: (typeof BLOG_ARTICLE_INDEX)[number]): InventorySnapshotArticleSummary {
  return {
    id: article.id,
    slug: article.slug,
    path: article.path,
    title: article.title,
    categorySlug: article.categorySlug,
    status: article.status,
    publishedAt: article.publishedAt,
    aiAssisted: Boolean(article.aiAssisted),
    relatedArticleSlugs: [...article.relatedArticleSlugs],
    tags: [...article.tags],
  };
}

export function buildInventorySnapshot(options: {
  inventory?: SiteInventoryResult;
  registry?: LinkRegistryResult;
  audit3D?: HtmlLinkAuditResult;
  auditSummaryPath?: string;
} = {}): InventorySnapshot {
  const inventory = options.inventory ?? buildSiteInventory();
  const registry = options.registry ?? buildLinkRegistry(inventory);
  const rulesEval = evaluateLinkRules(inventory, registry);

  const byStatus: Record<string, number> = {};
  let indexableCount = 0;
  let inSitemapCount = 0;
  let editorialEligibleCount = 0;

  for (const node of inventory.nodes) {
    byStatus[node.status] = (byStatus[node.status] ?? 0) + 1;
    if (node.indexable) indexableCount += 1;
    if (node.inSitemap) inSitemapCount += 1;
    if (node.allowsEditorialRecommendation) editorialEligibleCount += 1;
  }

  const publishedArticles = BLOG_ARTICLE_INDEX.filter((a) => a.status === 'published').map(
    summarizeNodeForSnapshot
  );
  const draftArticles = BLOG_ARTICLE_INDEX.filter((a) => a.status === 'draft').map(
    summarizeNodeForSnapshot
  );
  const inReviewArticles = BLOG_ARTICLE_INDEX.filter((a) => a.status === 'in_review').map(
    summarizeNodeForSnapshot
  );
  const archivedArticles = BLOG_ARTICLE_INDEX.filter((a) => a.status === 'archived').map(
    summarizeNodeForSnapshot
  );

  const editorialCategories = BLOG_CATEGORIES.map((cat) => {
    const node = inventory.byPath[normalizeInventoryPath(cat.path)];
    const publishedCount = publishedArticles.filter((a) => a.categorySlug === cat.slug).length;
    const draftCount = draftArticles.filter((a) => a.categorySlug === cat.slug).length;
    return {
      id: cat.id,
      slug: cat.slug,
      path: cat.path,
      name: cat.name,
      description: cat.description,
      editorialFocus: cat.editorialFocus,
      publishedArticleCount: publishedCount,
      draftArticleCount: draftCount,
      isEmptyPublished: publishedCount === 0,
      allowsEditorialRecommendation: Boolean(node?.allowsEditorialRecommendation),
      indexable: Boolean(node?.indexable),
    };
  });

  const commercialHubs = inventory.nodes
    .filter((n) => n.type === 'commercial_hub')
    .map((n) => ({
      id: n.id,
      path: n.path,
      title: n.title,
      commercialCategories: [...n.commercialCategories],
      allowsEditorialRecommendation: n.allowsEditorialRecommendation,
    }));

  const books = inventory.nodes
    .filter((n) => n.type === 'book')
    .map((n) => ({
      id: n.id,
      path: n.path,
      title: n.title,
      commercialCategories: [...n.commercialCategories],
      allowsEditorialRecommendation: n.allowsEditorialRecommendation,
      parentId: n.parentId,
    }));

  const coreAndInstitutionalPages = inventory.nodes
    .filter((n) =>
      n.type === 'home' ||
      n.type === 'library' ||
      n.type === 'systems' ||
      n.type === 'blog_hub' ||
      n.type === 'institutional'
    )
    .map((n) => ({
      id: n.id,
      path: n.path,
      title: n.title,
      type: n.type,
      indexable: n.indexable,
      allowsEditorialRecommendation: n.allowsEditorialRecommendation,
      allowsStructuralLinks: n.allowsStructuralLinks,
    }));

  const nonEligibleForEditorialRecommendation = inventory.nodes
    .filter((n) => !n.allowsEditorialRecommendation)
    .map((n) => {
      let reason = 'No elegible para recomendación editorial según 3A/3C.';
      if (n.status === 'draft') reason = 'Artículo en borrador (status: draft).';
      else if (n.status === 'in_review') reason = 'Artículo en revisión (status: in_review).';
      else if (n.status === 'archived') reason = 'Artículo archivado (status: archived).';
      else if (n.status === 'special') reason = 'Ruta especial no pública o de error.';
      else if (n.type === 'legal') reason = 'Página legal (solo enlace estructural).';
      else if (n.type === 'utility') reason = 'Página de utilidad/mapa HTML (solo estructural).';
      else if (n.type === 'blog_category' && !n.indexable) {
        reason = 'Categoría editorial vacía publicada (noindex, follow; solo estructural).';
      }
      return {
        id: n.id,
        path: n.path,
        title: n.title,
        type: n.type,
        status: n.status,
        reason,
      };
    });

  const audit3DDigest = options.audit3D
    ? buildAuditDigestFromResult(options.audit3D, 'runtime:runHtmlLinkAudit')
    : loadAuditSummaryIfPresent(options.auditSummaryPath);

  return {
    schemaVersion: '1.0',
    source: 'live_repository_3A_3B_3C',
    generatedAt: inventory.generatedAt,
    inventoryMeta: {
      inventoryGeneratedAt: inventory.generatedAt,
      totalNodes: inventory.nodes.length,
      byStatus,
      indexableCount,
      inSitemapCount,
      editorialEligibleCount,
    },
    policy: INTERNAL_LINKING_POLICY,
    editorialCategories,
    articles: {
      published: publishedArticles,
      draft: draftArticles,
      inReview: inReviewArticles,
      archived: archivedArticles,
    },
    commercialHubs,
    books,
    coreAndInstitutionalPages,
    nonEligibleForEditorialRecommendation,
    registrySummary: {
      registryGeneratedAt: registry.generatedAt,
      globalNavCount: registry.globalNav.length,
      declaredEdgesCount: registry.edges.filter((e) => e.status === 'declared').length,
      proposedEdgesCount: registry.edges.filter((e) => e.status === 'proposed').length,
      approvedEdgesCount: registry.edges.filter((e) => e.status === 'approved').length,
      archivedEdgesCount: registry.edges.filter((e) => e.status === 'archived').length,
      pendingDataSources: [...registry.pendingDataSources],
    },
    rulesBaselineSummary: {
      evaluatedAt: rulesEval.evaluatedAt,
      valid: rulesEval.valid,
      summary: rulesEval.summary,
    },
    audit3DDigest,
    explicitLimitations: [
      'No existe integración con Google Search Console: la detección de solapamiento es estrictamente preventiva.',
      'No existen datos de volumen de búsqueda, dificultad de keywords ni tráfico real en el repositorio.',
      'Las 6 categorías editoriales del blog son independientes de las 6 rutas comerciales de libros.',
      'El presupuesto editorial máximo es de 4 destinos únicos compartidos entre cuerpo inline (3F) y relatedArticleSlugs.',
      'Los artículos en borrador, revisión o archivados nunca se proponen como destinos enlazables.',
    ],
  };
}

// ---------------------------------------------------------------------------
// 2. Ejecución operativa de Editorial Preflight (3E) con trazabilidad 3G
// ---------------------------------------------------------------------------

export function executeEditorialPreflightForWorkflow(
  input: EditorialPreflightInput,
  options: {
    inventory?: SiteInventoryResult;
    registry?: LinkRegistryResult;
    audit3D?: HtmlLinkAuditResult;
    auditSummaryPath?: string;
    workflowState?: EditorialWorkflowState;
  } = {}
): WorkflowPreflightPackage {
  const inventory = options.inventory ?? buildSiteInventory();
  const registry = options.registry ?? buildLinkRegistry(inventory);
  const preflightReport = runEditorialPreflight(input, {
    inventory,
    registry,
    audit3D: options.audit3D,
  });

  const publishedForPreflight = getPublishedBlogArticlesForPreflight();
  const draftCount = BLOG_ARTICLE_INDEX.filter((a) => a.status === 'draft').length;
  const booksCount = inventory.nodes.filter((n) => n.type === 'book').length;
  const commercialHubsCount = inventory.nodes.filter((n) => n.type === 'commercial_hub').length;
  const audit3DDigest = options.audit3D
    ? buildAuditDigestFromResult(options.audit3D, 'runtime:runHtmlLinkAudit')
    : loadAuditSummaryIfPresent(options.auditSummaryPath);

  const workflowState =
    options.workflowState ?? createInitialWorkflowState(input.provisionalTitle);
  const workflowGateStatus = assertCanProceedToDrafting(
    workflowState,
    preflightReport.decision
  );

  return {
    schemaVersion: '1.0',
    executionSource: 'local_deterministic_3A_3B_3C_3E',
    verifiedInventoryFacts: {
      inventoryGeneratedAt: inventory.generatedAt,
      registryGeneratedAt: registry.generatedAt,
      rulesEvaluatedAt: preflightReport.evaluatedUsing.rulesEvaluatedAt,
      publishedArticlesCount: publishedForPreflight.length,
      draftArticlesExcludedCount: draftCount,
      editorialCategoriesCount: BLOG_CATEGORIES.length,
      booksCount,
      commercialHubsCount,
      maxEditorialDestinationsPerArticle:
        INTERNAL_LINKING_POLICY.maxEditorialDestinationsPerArticle,
      authorBylineExemptPath: INTERNAL_LINKING_POLICY.authorInternalPath,
      audit3DDigest,
    },
    preflightReport,
    classificationNotice: {
      verifiedDataFields: [
        'verifiedInventoryFacts',
        'preflightReport.evaluatedUsing',
        'preflightReport.categoryEvaluation.publishedArticleCount',
        'preflightReport.overlapAnalysis.excludedUnpublishedMatches',
        'preflightReport.outboundLinks.rejectedCandidates',
      ],
      editorialProposalFields: [
        'preflightReport.categoryEvaluation.recommendedCategorySlug',
        'preflightReport.roleClassification',
        'preflightReport.opportunities',
        'preflightReport.outboundLinks.suggestions',
        'preflightReport.inboundLinks (status: proposed)',
        'preflightReport.decision',
      ],
      searchConsoleDataAvailable: false,
      seoVolumeDataAvailable: false,
    },
    workflowGateStatus,
    nextRequiredHumanApproval:
      preflightReport.decision === 'ready_for_editorial_approval'
        ? 'preflight_approval'
        : 'revise_proposal_before_approval',
  };
}

// ---------------------------------------------------------------------------
// 3. Validación final del artículo redactado (blog/validation.ts + 3F + 3C)
// ---------------------------------------------------------------------------

function inspectArticleStructure(article: BlogArticle): DraftArticleValidationReport['structureChecks'] {
  const issues: ArticleStructureIssue[] = [];
  let h2 = 0;
  let h3 = 0;
  let paragraphCount = 0;
  let inlineLinksCount = 0;
  let wordCount = 0;
  let hasSeenH2 = false;

  for (let i = 0; i < article.content.length; i += 1) {
    const block = article.content[i];
    if (block.type === 'heading') {
      if (block.level === 2) {
        h2 += 1;
        hasSeenH2 = true;
      } else if (block.level === 3) {
        h3 += 1;
        if (!hasSeenH2) {
          issues.push({
            level: 'warning',
            code: 'H3_BEFORE_H2',
            field: `content[${i}]`,
            message: `Encabezado H3 ("${block.text}") aparece antes del primer H2.`,
          });
        }
      }
      wordCount += block.text.trim().split(/\s+/).filter(Boolean).length;
    } else if (block.type === 'paragraph') {
      paragraphCount += 1;
      const plain = getParagraphPlainText(block);
      wordCount += plain.trim().split(/\s+/).filter(Boolean).length;
      if (Array.isArray(block.segments)) {
        for (const seg of block.segments) {
          if (seg.type === 'link') inlineLinksCount += 1;
        }
      }
    } else if (block.type === 'list') {
      for (const item of block.items) {
        wordCount += item.trim().split(/\s+/).filter(Boolean).length;
      }
    } else if (block.type === 'quote' || block.type === 'callout') {
      wordCount += block.text.trim().split(/\s+/).filter(Boolean).length;
    }
  }

  if (h2 === 0) {
    issues.push({
      level: 'warning',
      code: 'NO_H2_HEADINGS',
      field: 'content',
      message: 'El artículo no contiene ningún encabezado H2 para estructurar secciones.',
    });
  }

  // Firma de autoría interna: la política 3A/3C indica usar ruta relativa en enlaces internos
  if (article.author?.url && /^https?:\/\//i.test(article.author.url)) {
    issues.push({
      level: 'warning',
      code: 'AUTHOR_URL_ABSOLUTE',
      field: 'author.url',
      message: `La URL interna de autoría ("${article.author.url}") es absoluta; para artículos nuevos se recomienda la ruta relativa "${INTERNAL_LINKING_POLICY.authorInternalPath}".`,
    });
  }

  return {
    valid: issues.every((i) => i.level !== 'error'),
    headingCount: { h2, h3 },
    paragraphCount,
    inlineLinksCount,
    estimatedWordCount: wordCount,
    issues,
  };
}

export function validateDraftArticlePackage(
  article: BlogArticle,
  options: {
    inventory?: SiteInventoryResult;
    registry?: LinkRegistryResult;
    workflowState?: EditorialWorkflowState;
    publishContext?: {
      confirmedByHuman: boolean;
      publishedAt: string;
      reviewedBy?: string;
    };
    maxEditorialDestinations?: number;
  } = {}
): DraftArticleValidationReport {
  const inventory = options.inventory ?? buildSiteInventory();
  const registry = options.registry ?? buildLinkRegistry(inventory);

  const editorialValidationRaw = validateBlogArticle(article);
  const inlineLinksValidation = validateArticleInlineLinks(article, {
    inventory,
    registry,
    maxEditorialDestinations: options.maxEditorialDestinations,
  });
  const structureChecks = inspectArticleStructure(article);

  const overallValidForDraftReview =
    editorialValidationRaw.valid && inlineLinksValidation.valid && structureChecks.valid;

  const workflowState =
    options.workflowState ?? createInitialWorkflowState(article.title);

  const draftApprovalGate = assertCanProceedToPublishPrep(
    workflowState,
    overallValidForDraftReview
  );
  const publishGate = assertCanPublish(workflowState, article);

  const canPublishResult = options.publishContext
    ? canPublishArticle(article, options.publishContext)
    : null;

  const readyToPublishWithExplicitAuth =
    overallValidForDraftReview &&
    publishGate.allowed &&
    (canPublishResult ? canPublishResult.valid : true);

  return {
    schemaVersion: '1.0',
    articleId: article.id,
    articleSlug: article.slug,
    articlePath: normalizeInventoryPath(article.path),
    sourceStatus: article.status,
    editorialValidation: {
      valid: editorialValidationRaw.valid,
      issues: editorialValidationRaw.issues,
    },
    inlineLinksValidation,
    structureChecks,
    publishReadiness: {
      readyToPublishWithExplicitAuth,
      canPublishResult,
      note:
        'Esta validación es de solo lectura: nunca cambia status a "published" ni modifica archivos existentes.',
    },
    overallValidForDraftReview,
    draftApprovalGate,
    publishGate,
    articleAutoModified: false,
    autoPublished: false,
  };
}
