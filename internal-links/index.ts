export {
  INTERNAL_LINKING_POLICY,
  type ArchitecturalPriority,
  type ArticleEditorialBudget,
  type DirectedLinkGraphSummary,
  type GlobalNavLinkEntry,
  type InternalLinkEdge,
  type InternalLinkPlacement,
  type InternalLinkRelationType,
  type InternalLinkStatus,
  type InternalPageNode,
  type InternalPageStatus,
  type InternalPageType,
  type InventoryValidationIssue,
  type InventoryValidationResult,
  type LinkRegistryResult,
  type LinkRegistryValidationIssue,
  type LinkRegistryValidationResult,
  type LinkRulesEvaluationResult,
  type NodeConnectivityReport,
  type OrphanClassification,
  type RelatedFallbackCandidateExclusion,
  type RelatedFallbackPlan,
  type RuleSeverity,
  type RuleViolation,
  type SiteInventoryResult,
  type TaxonomySupplementEntry,
} from './types.ts';

export {
  buildSiteInventory,
  getInventoryNodeById,
  getInventoryNodeByPath,
  normalizeInventoryPath,
  validateSiteInventory,
} from './siteInventory.ts';

export {
  ARCHIVED_LINK_EDGES,
  buildLinkRegistry,
  getEdgesByRelationType,
  getEdgesBySource,
  getEdgesByStatus,
  getEdgesByTarget,
  PROPOSED_LINK_EDGES,
  validateLinkRegistry,
} from './linkRegistry.ts';

export {
  buildDirectedGraphSummary,
  checkRelationCompatibility,
  evaluateArticleEditorialBudget,
  evaluateLinkRules,
  isEditorialBudgetConsuming,
  isEligibleEditorialTarget,
  isEligibleStructuralTarget,
  isGenericOrEmptyAnchor,
  planRelatedArticlesFallback,
  type RelatedFallbackOptions,
} from './linkRulesEngine.ts';

export {
  type HtmlAuditBookGraphReport,
  type HtmlAuditBookPair,
  type HtmlAuditDeclaredComparisonItem,
  type HtmlAuditDuplicateGroup,
  type HtmlAuditExcludedLinksCount,
  type HtmlAuditFileCoverage,
  type HtmlAuditFoundNotDeclaredPair,
  type HtmlAuditIntegritySnapshot,
  type HtmlAuditIssue,
  type HtmlAuditMatchStatus,
  type HtmlAuditSeverity,
  type HtmlDetectedLinkRecord,
  type HtmlLinkAuditResult,
  type HtmlUrlFormat,
} from './types.ts';

export {
  computeDistHtmlIntegritySnapshot,
  htmlFileToRoutePath,
  normalizeHtmlHref,
  runHtmlLinkAudit,
  type NormalizedHrefResult,
  type RunHtmlLinkAuditOptions,
} from './htmlLinkAudit.ts';

export {
  type EditorialArticleRole,
  type EditorialCategoryEvaluation,
  type EditorialContentType,
  type EditorialOpportunityItem,
  type EditorialOverlapAssessment,
  type EditorialOverlapMatch,
  type EditorialPreflightDecision,
  type EditorialPreflightInput,
  type EditorialPreflightMissingField,
  type EditorialPreflightReport,
  type EditorialRoleClassification,
  type EditorialSearchIntent,
  type PreflightInboundLinkSuggestion,
  type PreflightOutboundLinkSuggestion,
  type PreflightRejectedCandidate,
} from './types.ts';

export {
  getPublishedBlogArticlesForPreflight,
  runEditorialPreflight,
  type EditorialPreflightContext,
} from './editorialPreflight.ts';

export {
  extractCombinedEditorialLinksForArticle,
  extractInlineLinksFromArticle,
  validateArticleInlineLinks,
  type ExtractedInlineLink,
  type InlineLinksValidationResult,
  type InlineLinkValidationIssue,
  type ValidateInlineLinksContext,
} from './inlineLinksValidator.ts';

export {
  assertCanProceedToDrafting,
  assertCanProceedToPublishPrep,
  assertCanPublish,
  buildAuditDigestFromResult,
  buildInventorySnapshot,
  createInitialWorkflowState,
  executeEditorialPreflightForWorkflow,
  getWorkflowStage,
  loadAuditSummaryIfPresent,
  recordDraftApproval,
  recordPreflightApproval,
  recordPublishAuthorization,
  validateDraftArticlePackage,
  type ArticleStructureIssue,
  type AuditSummaryDigest,
  type DraftArticleValidationReport,
  type EditorialWorkflowState,
  type GateCheckResult,
  type HumanApprovalRecord,
  type InventorySnapshot,
  type InventorySnapshotArticleSummary,
  type WorkflowPreflightPackage,
  type WorkflowStage,
} from './aiStudioAdapter.ts';
