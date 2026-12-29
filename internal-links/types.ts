export type InternalPageType =
  | 'home'
  | 'library'
  | 'commercial_hub'
  | 'book'
  | 'systems'
  | 'blog_hub'
  | 'blog_category'
  | 'blog_article'
  | 'institutional'
  | 'legal'
  | 'utility'
  | 'special';

export type InternalPageStatus =
  | 'published'
  | 'draft'
  | 'in_review'
  | 'archived'
  | 'special';

export type ArchitecturalPriority =
  | 'pillar'
  | 'hub'
  | 'commercial'
  | 'supporting'
  | 'utility';

/**
 * Decisiones arquitectónicas confirmadas antes de la Etapa 3A.
 * Referencia única para las etapas posteriores (3B–3H).
 */
export const INTERNAL_LINKING_POLICY = {
  /** La firma de autoría en artículos es enlace estructural (exento del límite editorial de 4). */
  authorBylineMode: 'STRUCTURAL' as const,
  /** Las referencias internas al autor deben usar ruta relativa (URL absoluta solo en JSON-LD). */
  authorInternalUrlMode: 'RELATIVE' as const,
  authorInternalPath: '/sobre-fg-perspectiva/' as const,
  /** /mapa-del-sitio/ es destino estructural válido independientemente de su indexabilidad. */
  htmlSitemapRole: 'STRUCTURAL' as const,
  /** Las categorías vacías publicadas valen para navegación estructural, no como recomendación editorial. */
  emptyBlogCategoryRole: 'STRUCTURAL' as const,
  /** Tope inicial recomendado de destinos editoriales únicos por artículo del blog. */
  maxEditorialDestinationsPerArticle: 4,
} as const;

export interface InternalPageNode {
  /** Identificador único y estable independiente de cambios de título o ruta. */
  id: string;
  /** Ruta relativa normalizada con barra inicial y final (ej. "/biblioteca/"). */
  path: string;
  /** URL canónica absoluta cuando corresponde. */
  canonicalUrl: string | null;
  /** Título principal de la página. */
  title: string;
  /** Clasificación funcional según la especificación de la Fase 2. */
  type: InternalPageType;
  /** Sección general del sitio a la que pertenece. */
  section: string;
  /** Estado real sincronizado con la fuente de datos del proyecto. */
  status: InternalPageStatus;
  /** Indica si la meta robots actual permite indexación (`index`). */
  indexable: boolean;
  /** Valor real de la directiva meta robots obtenida de seo.ts / blogSeo.ts. */
  robotsContent: string;
  /** Indica si aparece actualmente en sitemap.xml. */
  inSitemap: boolean;
  /** Indica si la página puede ser destino válido de enlaces estructurales. */
  allowsStructuralLinks: boolean;
  /** Indica si puede proponerse como destino editorial contextual o relacionado. */
  allowsEditorialRecommendation: boolean;
  /** Categorías editoriales relacionadas (independientes de las comerciales). */
  editorialCategories: string[];
  /** Categorías o rutas comerciales relacionadas (independientes de las editoriales). */
  commercialCategories: string[];
  /** Tema principal (solo cuando está respaldado por los datos reales). */
  primaryTopic: string | null;
  /** Temas secundarios verificables. */
  secondaryTopics: string[];
  /** Conceptos o etiquetas reales asociados (no implica volumen ni datos SEO externos). */
  keywords: string[];
  /** Prioridad dentro de la arquitectura del sitio. */
  architecturalPriority: ArchitecturalPriority;
  /** Identificador estable de la página superior, si existe. */
  parentId: string | null;
  /** Identificadores de nodos relacionados declarados explícitamente (sin inventar). */
  relatedTopicIds: string[];
  /** Archivo real del proyecto del que procede el contenido o la vista. */
  sourceFile: string;
  /** Fecha ISO de la última verificación del registro. */
  lastAuditDate: string;
  /** Notas técnicas verificables sobre discrepancias o particularidades. */
  notes?: string;
}

export interface TaxonomySupplementEntry {
  primaryTopic?: string;
  secondaryTopics?: string[];
  keywords?: string[];
  architecturalPriority?: ArchitecturalPriority;
  relatedTopicIds?: string[];
  notes?: string;
}

export interface InventoryValidationIssue {
  level: 'error' | 'warning' | 'observation';
  code: string;
  message: string;
  nodeId?: string;
  path?: string;
}

export interface InventoryValidationResult {
  valid: boolean;
  issues: InventoryValidationIssue[];
  stats: {
    totalNodes: number;
    byType: Record<InternalPageType, number>;
    byStatus: Record<InternalPageStatus, number>;
    indexableCount: number;
    inSitemapCount: number;
    allowsEditorialRecommendationCount: number;
  };
}

export interface SiteInventoryResult {
  generatedAt: string;
  siteBaseUrl: string;
  policy: typeof INTERNAL_LINKING_POLICY;
  nodes: readonly InternalPageNode[];
  byId: Readonly<Record<string, InternalPageNode>>;
  byPath: Readonly<Record<string, InternalPageNode>>;
}

// ---------------------------------------------------------------------------
// Etapa 3B — Link Registry types
// ---------------------------------------------------------------------------

export type InternalLinkRelationType =
  | 'global_nav'
  | 'structural'
  | 'breadcrumb'
  | 'editorial_contextual'
  | 'editorial_related'
  | 'commercial_bridge'
  | 'sibling_book'
  | 'author_reference';

export type InternalLinkPlacement =
  | 'header'
  | 'footer'
  | 'breadcrumb'
  | 'body'
  | 'sidebar'
  | 'related_block'
  | 'card_grid'
  | 'directory'
  | 'other';

export type InternalLinkStatus =
  | 'declared'
  | 'detected'
  | 'proposed'
  | 'approved'
  | 'invalid'
  | 'archived';

export interface InternalLinkEdge {
  /** Identificador único y estable de la relación o enlace. */
  id: string;
  /** ID estable de la página de origen en Site Inventory. */
  sourceId: string;
  /** ID estable de la página de destino en Site Inventory. */
  targetId: string;
  /** Tipo de relación según la especificación de la Fase 2. */
  relationType: InternalLinkRelationType;
  /** Ubicación del enlace dentro de la página. */
  placement: InternalLinkPlacement;
  /** Texto visible o etiqueta descriptiva del enlace. */
  anchorText: string;
  /** Estado de la relación (nunca mezclar proposed/archived con enlaces activos). */
  status: InternalLinkStatus;
  /** Justificación editorial o arquitectónica verificable. */
  editorialReason: string;
  /** Fecha ISO de creación del registro. */
  createdAt: string;
  /** Fecha ISO de la última validación (null si aún no se ha contrastado). */
  lastValidatedAt: string | null;
  /** Notas técnicas verificables cuando proceda. */
  notes?: string;
}

/**
 * Representa un enlace de navegación global compartido (Header o Footer)
 * sin multiplicar artificialmente el mismo enlace por cada una de las 50 páginas.
 */
export interface GlobalNavLinkEntry {
  id: string;
  placement: 'header' | 'footer';
  group: 'logo' | 'primary_nav' | 'footer_nav' | 'footer_legal';
  targetId: string;
  targetPath: string;
  anchorText: string;
  relationType: 'global_nav';
  status: 'declared';
  sourceFile: string;
  notes?: string;
}

export interface LinkRegistryValidationIssue {
  level: 'error' | 'warning' | 'observation';
  code: string;
  message: string;
  edgeId?: string;
}

export interface LinkRegistryValidationResult {
  valid: boolean;
  issues: LinkRegistryValidationIssue[];
  stats: {
    totalEdges: number;
    totalGlobalNavEntries: number;
    byRelationType: Record<InternalLinkRelationType, number>;
    byPlacement: Record<InternalLinkPlacement, number>;
    byStatus: Record<InternalLinkStatus, number>;
  };
}

export interface LinkRegistryResult {
  generatedAt: string;
  globalNav: readonly GlobalNavLinkEntry[];
  edges: readonly InternalLinkEdge[];
  byId: Readonly<Record<string, InternalLinkEdge>>;
  /** Resumen explícito de qué tipos aún no tienen datos declarativos en origen. */
  pendingDataSources: readonly string[];
}

// ---------------------------------------------------------------------------
// Etapa 3C — Link Rules Engine types
// ---------------------------------------------------------------------------

export type RuleSeverity = 'error' | 'warning' | 'opportunity' | 'observation';

export interface RuleViolation {
  ruleId: string;
  severity: RuleSeverity;
  message: string;
  sourceId?: string;
  targetId?: string;
  edgeId?: string;
  relationType?: InternalLinkRelationType;
  placement?: InternalLinkPlacement;
}

export interface ArticleEditorialBudget {
  articleId: string;
  maxAllowed: number;
  editorialEdgesCount: number;
  uniqueEditorialTargetIds: string[];
  exemptStructuralCount: number;
  remainingBudget: number;
  exceedsLimit: boolean;
  duplicateTargetIds: string[];
}

export type OrphanClassification =
  | 'none'
  | 'absolute_orphan'
  | 'editorial_orphan'
  | 'thematic_isolation';

export interface NodeConnectivityReport {
  nodeId: string;
  path: string;
  type: InternalPageType;
  status: InternalPageStatus;
  indexable: boolean;
  totalInbound: number;
  totalOutbound: number;
  editorialInbound: number;
  editorialOutbound: number;
  structuralInbound: number;
  orphanClassification: OrphanClassification;
  excludedFromEditorialOrphanCheck: boolean;
}

export interface DirectedLinkGraphSummary {
  nodeCount: number;
  declaredEdgeCount: number;
  /** Componentes conexos considerando solo aristas de contenido/estructura (sin navegación global). */
  disconnectedGroups: string[][];
  emptyPublishedCategoryIds: string[];
  nodeMetrics: Readonly<Record<string, NodeConnectivityReport>>;
}

export interface RelatedFallbackCandidateExclusion {
  targetId: string;
  reason:
    | 'self'
    | 'missing_node'
    | 'not_eligible_editorial'
    | 'already_used'
    | 'duplicate_candidate'
    | 'budget_exhausted';
}

export interface RelatedFallbackPlan {
  articleId: string;
  maxEditorialBudget: number;
  alreadyUsedEditorialTargetIds: string[];
  remainingBudgetBeforeFallback: number;
  selectedTargetIds: string[];
  remainingBudgetAfterFallback: number;
  excludedCandidates: RelatedFallbackCandidateExclusion[];
}

export interface LinkRulesEvaluationResult {
  evaluatedAt: string;
  /** True solo si no existen violaciones de severidad 'error'. */
  valid: boolean;
  summary: {
    errorCount: number;
    warningCount: number;
    opportunityCount: number;
    observationCount: number;
  };
  violations: RuleViolation[];
  articleBudgets: Readonly<Record<string, ArticleEditorialBudget>>;
  graph: DirectedLinkGraphSummary;
}

// ---------------------------------------------------------------------------
// Etapa 3D — HTML Link Audit types
// ---------------------------------------------------------------------------

export type HtmlAuditSeverity =
  | 'critical_error'
  | 'warning'
  | 'opportunity'
  | 'observation';

export type HtmlAuditMatchStatus =
  | 'declared_and_found'
  | 'declared_not_found'
  | 'found_not_declared'
  | 'broken_target'
  | 'duplicate'
  | 'uncertain';

export type HtmlUrlFormat =
  | 'relative'
  | 'same_origin_absolute'
  | 'relative_no_trailing_slash'
  | 'relative_with_query_or_hash'
  | 'root_index_html'
  | 'uncertain';

export interface HtmlDetectedLinkRecord {
  id: string;
  sourceHtmlFile: string;
  sourcePath: string;
  sourceNodeId: string | null;
  rawHref: string;
  normalizedTargetPath: string | null;
  urlFormat: HtmlUrlFormat;
  targetNodeId: string | null;
  anchorText: string;
  ariaLabel: string;
  effectiveAnchorText: string;
  isEmptyVisibleText: boolean;
  isGenericAnchor: boolean;
  relationType: InternalLinkRelationType;
  placement: InternalLinkPlacement;
  /** Estado siempre 'detected'; nunca se promueve automáticamente a 'approved'. */
  status: 'detected';
  matchStatus: HtmlAuditMatchStatus;
  matchedRegistryId: string | null;
  matchedRegistryStatus: InternalLinkStatus | null;
  isDuplicateInSameRegion: boolean;
  isDuplicateTargetInMain: boolean;
  isSelfLink: boolean;
  inGlobalNav: boolean;
  /** Atributo aria-current del elemento <a> cuando está presente (ej. "page"). */
  ariaCurrent?: string;
  /** True únicamente cuando es un autoenlace dentro de <nav> con aria-current="page". */
  isActiveNavCurrentPage?: boolean;
  notes?: string;
}

export interface HtmlAuditIssue {
  severity: HtmlAuditSeverity;
  ruleId: string;
  message: string;
  sourcePath?: string;
  sourceHtmlFile?: string;
  targetPath?: string;
  rawHref?: string;
  relationType?: InternalLinkRelationType;
  placement?: InternalLinkPlacement;
  matchedRegistryId?: string;
}

export interface HtmlAuditDeclaredComparisonItem {
  registryId: string;
  registryType: 'edge' | 'global_nav';
  sourceId: string | null;
  sourcePath: string | null;
  targetId: string;
  targetPath: string;
  relationType: InternalLinkRelationType;
  placement: InternalLinkPlacement;
  expectedAnchorText: string;
  status: 'declared';
  foundInHtml: boolean;
  detectedOccurrences: number;
  htmlFilesCount: number;
  matchedUrlFormats: HtmlUrlFormat[];
  notes?: string;
}

export interface HtmlAuditFoundNotDeclaredPair {
  sourcePath: string;
  sourceNodeId: string | null;
  targetPath: string;
  targetNodeId: string | null;
  relationType: InternalLinkRelationType;
  placement: InternalLinkPlacement;
  status: 'detected';
  occurrences: number;
  anchors: string[];
  urlFormats: HtmlUrlFormat[];
}

export interface HtmlAuditBookPair {
  sourceId: string;
  sourcePath: string;
  sourceCategory: string | null;
  targetId: string;
  targetPath: string;
  targetCategory: string | null;
  sameCategory: boolean;
  anchorText: string;
  occurrences: number;
  placement: InternalLinkPlacement;
}

export interface HtmlAuditBookGraphReport {
  totalBookPages: number;
  inspectedBookPages: number;
  totalSiblingBookOccurrences: number;
  uniqueSiblingBookPairs: number;
  sameCategoryPairs: number;
  crossCategoryPairs: number;
  booksWithOutgoingSiblingLinks: number;
  booksWithoutOutgoingSiblingLinks: string[];
  booksWithoutIncomingSiblingLinks: string[];
  pairs: HtmlAuditBookPair[];
}

export interface HtmlAuditDuplicateGroup {
  sourcePath: string;
  targetPath: string;
  placement: InternalLinkPlacement;
  occurrences: number;
  relationTypes: InternalLinkRelationType[];
  anchors: string[];
  scope: 'global_nav' | 'main';
  classification: 'expected_responsive_nav' | 'card_grid_repeat' | 'editorial_repeat' | 'structural_repeat';
}

export interface HtmlAuditIntegritySnapshot {
  htmlFileCount: number;
  totalBytes: number;
  combinedSha256: string;
}

export interface HtmlAuditExcludedLinksCount {
  external: number;
  fragmentOnly: number;
  mailtoOrTel: number;
  otherNonNavigable: number;
}

export interface HtmlAuditFileCoverage {
  htmlFile: string;
  routePath: string;
  inInventory: boolean;
  nodeId: string | null;
  canonicalMatchesInventory: boolean | null;
  internalLinksCount: number;
  headerLinksCount: number;
  footerLinksCount: number;
  mainLinksCount: number;
}

export interface HtmlLinkAuditResult {
  schemaVersion: '1.0';
  distDirRelative: string;
  inventoryGeneratedAt: string;
  registryGeneratedAt: string;
  rulesEvaluatedAt: string;
  integrityBefore: HtmlAuditIntegritySnapshot;
  integrityAfter: HtmlAuditIntegritySnapshot;
  distUnchanged: boolean;
  summary: {
    htmlFilesInspected: number;
    inventoryNodesTotal: number;
    inventoryNodesWithHtml: number;
    inventoryNodesWithoutHtml: string[];
    htmlFilesWithoutInventoryNode: string[];
    totalInternalLinkOccurrences: number;
    headerInternalOccurrences: number;
    footerInternalOccurrences: number;
    mainInternalOccurrences: number;
    outsideLayoutInternalOccurrences: number;
    excludedLinks: HtmlAuditExcludedLinksCount;
    byRelationType: Record<InternalLinkRelationType, number>;
    byPlacement: Record<InternalLinkPlacement, number>;
    byMatchStatus: Record<HtmlAuditMatchStatus, number>;
    byUrlFormat: Record<HtmlUrlFormat, number>;
    bySeverity: Record<HtmlAuditSeverity, number>;
    declaredEdgesTotal: number;
    declaredEdgesFound: number;
    declaredEdgesNotFound: number;
    declaredGlobalNavTotal: number;
    declaredGlobalNavFound: number;
    declaredGlobalNavNotFound: number;
    foundNotDeclaredMainPairs: number;
    foundNotDeclaredGlobalNavOccurrences: number;
    brokenTargetsCount: number;
    uncertainLinksCount: number;
    duplicateMainGroupsCount: number;
    duplicateGlobalNavGroupsCount: number;
    absoluteInternalLinksCount: number;
    nonTrailingSlashInternalLinksCount: number;
    activeNavCurrentPageLinksCount: number;
    statusSeparation: {
      declaredCount: number;
      detectedCount: number;
      approvedCount: number;
      autoPromotedToApproved: 0;
    };
  };
  fileCoverage: HtmlAuditFileCoverage[];
  declaredEdgesComparison: HtmlAuditDeclaredComparisonItem[];
  declaredGlobalNavComparison: HtmlAuditDeclaredComparisonItem[];
  foundNotDeclaredPairs: HtmlAuditFoundNotDeclaredPair[];
  brokenTargets: HtmlDetectedLinkRecord[];
  uncertainLinks: HtmlDetectedLinkRecord[];
  duplicateGroups: HtmlAuditDuplicateGroup[];
  siblingBookReport: HtmlAuditBookGraphReport;
  rulesEngineBaseline: {
    valid: boolean;
    summary: LinkRulesEvaluationResult['summary'];
    violations: RuleViolation[];
  };
  rulesEngineOnDetected: {
    valid: boolean;
    evaluatedEdgesCount: number;
    summary: LinkRulesEvaluationResult['summary'];
    violations: RuleViolation[];
    articleBudgets: Readonly<Record<string, ArticleEditorialBudget>>;
    disconnectedGroups: string[][];
    emptyPublishedCategoryIds: string[];
  };
  issues: HtmlAuditIssue[];
  detectedLinks: HtmlDetectedLinkRecord[];
}

// ---------------------------------------------------------------------------
// Etapa 3E — Editorial Preflight types
// ---------------------------------------------------------------------------

export type EditorialSearchIntent =
  | 'informational'
  | 'commercial_investigation'
  | 'transactional'
  | 'navigational'
  | 'procedural'
  | 'comparative'
  | 'unspecified';

export type EditorialContentType =
  | 'guide'
  | 'pillar_overview'
  | 'tutorial'
  | 'comparison'
  | 'analysis'
  | 'checklist'
  | 'faq'
  | 'case_study'
  | 'unspecified';

export type EditorialArticleRole = 'pillar' | 'complementary' | 'supporting';

export type EditorialOverlapAssessment =
  | 'possible_duplication'
  | 'possible_cannibalization'
  | 'thematic_complementarity'
  | 'expansion_of_existing'
  | 'new_editorial_opportunity';

export type EditorialPreflightDecision =
  | 'ready_for_editorial_approval'
  | 'needs_revision'
  | 'possible_overlap'
  | 'insufficient_information';

export interface EditorialPreflightInput {
  /** Título provisional del artículo propuesto. */
  provisionalTitle?: string;
  /** Tema o descripción breve del enfoque editorial. */
  topicDescription?: string;
  /** Slug, ID o nombre de categoría editorial (independiente de rutas comerciales). */
  editorialCategory?: string;
  /** Palabra clave principal (opcional si falta en entrada parcial). */
  primaryKeyword?: string;
  /** Palabras clave secundarias opcionales. */
  secondaryKeywords?: string[];
  /** Intención de búsqueda declarada o descrita en texto libre. */
  searchIntent?: EditorialSearchIntent | string;
  /** Objetivo editorial principal del artículo. */
  articleObjective?: string;
  /** Formato o tipo de contenido propuesto. */
  proposedContentType?: EditorialContentType | string;
  /** Anclas sugeridas manualmente a validar contra reglas anti-artificialidad. */
  candidateOutboundAnchors?: Array<{ targetPath: string; anchorText: string }>;
  /** Destinos manuales opcionales para validar elegibilidad/presupuesto. */
  candidateOutboundPaths?: string[];
}

export interface EditorialPreflightMissingField {
  field: keyof EditorialPreflightInput;
  label: string;
  requiredForReliableAssessment: boolean;
  reason: string;
}

export interface EditorialOverlapMatch {
  nodeId: string;
  path: string;
  title: string;
  type: InternalPageType;
  status: InternalPageStatus;
  editorialCategory: string | null;
  titleSimilarity: number;
  keywordOverlapScore: number;
  topicOverlapScore: number;
  combinedScore: number;
  sameIntentDetected: boolean;
  inferredExistingIntent: EditorialSearchIntent;
  assessment: EditorialOverlapAssessment;
  sharedTerms: string[];
  explanation: string;
  /** Recordatorio explícito: no existe dato real de Search Console. */
  searchConsoleConfirmed: false;
}

export interface EditorialCategoryEvaluation {
  providedCategoryInput: string | null;
  recommendedCategoryId: string;
  recommendedCategorySlug: string;
  recommendedCategoryName: string;
  recommendedCategoryPath: string;
  publishedArticleCount: number;
  isEmptyCategory: boolean;
  isExplicitlyProvidedValid: boolean;
  isAmbiguous: boolean;
  alternativeCategories: Array<{
    categoryId: string;
    categorySlug: string;
    categoryName: string;
    score: number;
    reason: string;
  }>;
  rationale: string;
}

export interface EditorialRoleClassification {
  role: EditorialArticleRole;
  rationale: string;
  relatedPillarCandidates: Array<{
    nodeId: string;
    path: string;
    title: string;
    reason: string;
  }>;
}

export interface EditorialOpportunityItem {
  opportunityId: string;
  category:
    | 'uncovered_topic'
    | 'underdeveloped_subtopic'
    | 'low_coverage_category'
    | 'pillar_candidate'
    | 'expand_existing'
    | 'editorial_to_commercial_bridge';
  title: string;
  description: string;
  justification: string;
  relatedNodeIds: string[];
  priority: 'high' | 'medium' | 'low';
}

export interface PreflightOutboundLinkSuggestion {
  nodeId: string;
  path: string;
  title: string;
  pageType: InternalPageType;
  relationType: InternalLinkRelationType;
  placement: InternalLinkPlacement;
  suggestedAnchorText: string;
  consumesEditorialBudget: boolean;
  editorialJustification: string;
  validationPassed: boolean;
}

export interface PreflightInboundLinkSuggestion {
  sourceNodeId: string;
  sourcePath: string;
  sourceTitle: string;
  sourcePageType: InternalPageType;
  connectionKind:
    | 'thematic_relation'
    | 'complementary_article'
    | 'editorial_commercial_bridge';
  suggestedAnchorText: string;
  approximatePlacement: InternalLinkPlacement;
  reason: string;
  priority: 'high' | 'medium' | 'low';
  /** Solo propuesta; nunca modifica el artículo origen automáticamente. */
  status: 'proposed';
}

export interface PreflightRejectedCandidate {
  targetInput: string;
  anchorText?: string;
  reason:
    | 'missing_in_inventory'
    | 'draft_excluded'
    | 'archived_excluded'
    | 'ineligible_editorial_target'
    | 'duplicate_target'
    | 'budget_exceeded'
    | 'generic_or_empty_anchor'
    | 'artificial_keyword_anchor'
    | 'no_thematic_justification';
  explanation: string;
}

export interface EditorialPreflightReport {
  schemaVersion: '1.0';
  evaluatedUsing: {
    inventoryGeneratedAt: string;
    registryGeneratedAt: string;
    rulesEvaluatedAt: string;
    audit3DIncluded: boolean;
  };
  /** 1. Datos de la propuesta y completitud */
  proposal: {
    normalizedTitle: string | null;
    topicDescription: string | null;
    primaryKeyword: string | null;
    secondaryKeywords: string[];
    proposedContentType: EditorialContentType;
    articleObjective: string | null;
    missingFields: EditorialPreflightMissingField[];
    completenessScore: number;
  };
  /** 2. Evaluación de la intención de búsqueda */
  searchIntentEvaluation: {
    declaredInput: string | null;
    normalizedIntent: EditorialSearchIntent;
    inferredFromText: EditorialSearchIntent;
    isConsistentWithProposal: boolean;
    notes: string;
  };
  /** 3. Categoría editorial recomendada (independiente de rutas comerciales) */
  categoryEvaluation: EditorialCategoryEvaluation;
  /** 4. Clasificación como pilar, complementario o apoyo */
  roleClassification: EditorialRoleClassification;
  /** 5. Análisis preventivo de duplicidad y posible canibalización */
  overlapAnalysis: {
    overallAssessment: EditorialOverlapAssessment;
    basedOnSearchConsole: false;
    disclaimer: string;
    highestSimilarityScore: number;
    matches: EditorialOverlapMatch[];
    excludedUnpublishedMatches: Array<{
      nodeId: string;
      path: string;
      title: string;
      status: InternalPageStatus;
      reason: string;
    }>;
  };
  /** 6. Contenidos existentes relacionados (solo publicados) */
  relatedExistingContent: Array<{
    nodeId: string;
    path: string;
    title: string;
    type: InternalPageType;
    editorialCategory: string | null;
    commercialCategory: string | null;
    relevanceScore: number;
    relationNote: string;
  }>;
  /** 7. Oportunidades temáticas detectadas */
  opportunities: EditorialOpportunityItem[];
  /** 8. Enlaces salientes recomendados (máximo 4 destinos editoriales únicos) */
  outboundLinks: {
    maxEditorialDestinations: number;
    editorialDestinationsUsed: number;
    remainingEditorialBudget: number;
    suggestions: PreflightOutboundLinkSuggestion[];
    structuralAuthorReferenceNote: string;
    rejectedCandidates: PreflightRejectedCandidate[];
  };
  /** 9. Enlaces entrantes potenciales (solo propuestas, sin modificar artículos) */
  inboundLinks: PreflightInboundLinkSuggestion[];
  /** 10. Advertencias y aspectos pendientes */
  warnings: string[];
  pendingItems: string[];
  /** 11. Recomendación final (nunca aprueba ni publica automáticamente) */
  decision: EditorialPreflightDecision;
  decisionSummary: string;
  requiresHumanApproval: true;
  autoApproved: false;
}


