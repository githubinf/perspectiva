import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { BLOG_ARTICLE_LOADERS } from '../blog/articles/index.ts';
import type { BlogArticle } from '../blog/types.ts';
import {
  assertCanProceedToDrafting,
  assertCanProceedToPublishPrep,
  assertCanPublish,
  buildInventorySnapshot,
  createInitialWorkflowState,
  executeEditorialPreflightForWorkflow,
  getWorkflowStage,
  recordDraftApproval,
  recordPreflightApproval,
  recordPublishAuthorization,
  validateDraftArticlePackage,
} from './aiStudioAdapter.ts';
import { buildSiteInventory } from './siteInventory.ts';
import type { SiteInventoryResult } from './types.ts';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  detail?: string;
}

const results: TestResult[] = [];

async function runTest(id: string, name: string, fn: () => void | Promise<void>): Promise<void> {
  try {
    await fn();
    results.push({ id, name, passed: true });
    console.log(`PASS [${id}] ${name}`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    results.push({ id, name, passed: false, detail: message });
    console.error(`FAIL [${id}] ${name}: ${message}`);
  }
}

function makeDraftArticle(overrides: Partial<BlogArticle> = {}): BlogArticle {
  return {
    id: 'test-draft-3g-001',
    slug: 'guia-newsletter-editorial-prueba-3g',
    path: '/blog/articulo/guia-newsletter-editorial-prueba-3g/',
    categoryId: 'cat-marketing-desarrollo-audiencias',
    categorySlug: 'marketing-y-desarrollo-de-audiencias',
    title: 'Cómo estructurar una newsletter editorial para retener lectores',
    subtitle: 'Método práctico para sostener una relación directa con tu audiencia.',
    excerpt: 'Pasos concretos para diseñar el formato, la frecuencia y la conexión entre tu newsletter y tu blog.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'draft',
    createdAt: '2026-12-29T10:00:00Z',
    updatedAt: '2026-12-29T10:00:00Z',
    publishedAt: null,
    reviewedAt: null,
    reviewedBy: null,
    readingTimeMinutes: 6,
    tags: ['newsletter editorial', 'email marketing', 'audiencias'],
    featured: false,
    relatedArticleSlugs: ['que-es-el-marketing-digital'],
    aiAssisted: true,
    seo: {
      title: 'Newsletter editorial para retener lectores | FG Perspectiva',
      description: 'Aprende a estructurar una newsletter editorial conectada con tu blog para fidelizar lectores sin depender solo de redes sociales.',
    },
    content: [
      {
        type: 'heading',
        level: 2,
        text: 'Por qué una newsletter complementa el blog',
      },
      {
        type: 'paragraph',
        text: 'Una newsletter permite sostener una relación directa que refuerza la estrategia de contenidos para un blog desde cero.',
        segments: [
          { type: 'text', text: 'Una newsletter permite sostener una relación directa que refuerza la ' },
          {
            type: 'link',
            id: 'lnk-contenidos-01',
            anchorText: 'estrategia de contenidos para un blog desde cero',
            targetPath: '/blog/articulo/estrategia-de-contenidos-para-un-blog-desde-cero/',
            relationType: 'editorial_contextual',
          },
          { type: 'text', text: '.' },
        ],
      },
    ],
    ...overrides,
  };
}

function runCli(args: string[], stdinJson?: unknown) {
  return spawnSync('npx', ['tsx', 'internal-links/editorialWorkflowCli.ts', ...args], {
    input: stdinJson !== undefined ? JSON.stringify(stdinJson) : undefined,
    encoding: 'utf8',
    timeout: 30000,
  });
}

async function main(): Promise<void> {
  // 1. Consulta del inventario real y actualizado
  await runTest('3G-01', 'Consulta snapshot vivo real (6 categorías, 12 publicados, 0 borradores, 23 libros, 6 rutas comerciales)', () => {
    const snapshot = buildInventorySnapshot();
    assert.equal(snapshot.source, 'live_repository_3A_3B_3C');
    assert.equal(snapshot.editorialCategories.length, 6);
    assert.equal(snapshot.articles.published.length, 12);
    assert.equal(snapshot.articles.draft.length, 0);
    assert.equal(snapshot.books.length, 23);
    assert.equal(snapshot.commercialHubs.length, 6);
    assert.equal(snapshot.policy.maxEditorialDestinationsPerArticle, 4);
    assert.equal(snapshot.rulesBaselineSummary.valid, true);
    assert.equal(snapshot.registrySummary.globalNavCount, 15);
    assert.equal(snapshot.registrySummary.declaredEdgesCount, 190);
    assert.ok(snapshot.nonEligibleForEditorialRecommendation.length > 0);
    assert.ok(
      snapshot.nonEligibleForEditorialRecommendation.every(
        (n) => n.type !== 'blog_article'
      ),
      'Con 0 borradores, ningún artículo publicado debe figurar como no elegible editorialmente.'
    );
    assert.equal(snapshot.audit3DDigest?.htmlFilesInspected, 58);
  });

  // 2. Nuevo artículo con información suficiente ejecuta Editorial Preflight real (3E)
  await runTest('3G-02', 'Propuesta con información suficiente ejecuta runEditorialPreflight() real', () => {
    const pkg = executeEditorialPreflightForWorkflow({
      provisionalTitle: 'Cómo estructurar una newsletter editorial para retener lectores',
      topicDescription:
        'Guía práctica para diseñar el formato, la frecuencia y la relación entre una newsletter propia y los artículos del blog.',
      editorialCategory: 'marketing-y-desarrollo-de-audiencias',
      primaryKeyword: 'newsletter editorial',
      secondaryKeywords: ['email marketing', 'retención de audiencia', 'medios propios'],
      searchIntent: 'informational',
      articleObjective:
        'Explicar cómo crear una newsletter sostenible conectada al activo editorial propio sin depender solo de redes sociales.',
      proposedContentType: 'guide',
    });

    assert.equal(pkg.executionSource, 'local_deterministic_3A_3B_3C_3E');
    assert.equal(pkg.verifiedInventoryFacts.publishedArticlesCount, 12);
    assert.equal(pkg.verifiedInventoryFacts.draftArticlesExcludedCount, 0);
    assert.equal(pkg.preflightReport.requiresHumanApproval, true);
    assert.equal(pkg.preflightReport.autoApproved, false);
    assert.equal(pkg.preflightReport.overlapAnalysis.basedOnSearchConsole, false);
    assert.equal(pkg.classificationNotice.searchConsoleDataAvailable, false);
    assert.equal(pkg.classificationNotice.seoVolumeDataAvailable, false);
    assert.ok(pkg.preflightReport.outboundLinks.suggestions.length <= 4);
    assert.ok(pkg.preflightReport.outboundLinks.editorialDestinationsUsed <= 4);
    // Sin aprobación humana 1, no se puede pasar a redactar
    assert.equal(pkg.workflowGateStatus.allowed, false);
  });

  // 3. Información insuficiente solicita datos adicionales
  await runTest('3G-03', 'Propuesta incompleta devuelve insufficient_information y bloquea redacción', () => {
    const pkg = executeEditorialPreflightForWorkflow({
      provisionalTitle: 'Ideas de productividad',
    });
    assert.equal(pkg.preflightReport.decision, 'insufficient_information');
    assert.ok(pkg.preflightReport.proposal.missingFields.length >= 2);
    assert.equal(pkg.workflowGateStatus.allowed, false);
    assert.equal(pkg.nextRequiredHumanApproval, 'revise_proposal_before_approval');
  });

  // 4. Tema con posible solapamiento devuelve advertencia / possible_overlap
  await runTest('3G-04', 'Tema con solapamiento frente a artículo publicado devuelve possible_overlap', () => {
    const pkg = executeEditorialPreflightForWorkflow({
      provisionalTitle: 'Qué es el marketing digital y cómo funciona en proyectos online',
      topicDescription:
        'Explicación de las funciones del marketing digital, medios propios, ganados y pagados dentro de un proyecto online.',
      editorialCategory: 'marketing-y-desarrollo-de-audiencias',
      primaryKeyword: 'marketing digital',
      secondaryKeywords: ['medios propios', 'captación'],
      searchIntent: 'informational',
      articleObjective: 'Explicar desde cero qué es el marketing digital y sus cuatro funciones.',
      proposedContentType: 'guide',
    });
    assert.equal(pkg.preflightReport.decision, 'possible_overlap');
    assert.ok(
      pkg.preflightReport.overlapAnalysis.overallAssessment === 'possible_duplication' ||
        pkg.preflightReport.overlapAnalysis.overallAssessment === 'possible_cannibalization'
    );
    assert.equal(pkg.preflightReport.overlapAnalysis.basedOnSearchConsole, false);
    assert.equal(pkg.workflowGateStatus.allowed, false);
  });

  // 5. Destino editorial publicado permitido
  await runTest('3G-05', 'Artículo válido con destino editorial publicado y firma relativa supera validación', () => {
    const report = validateDraftArticlePackage(makeDraftArticle());
    assert.equal(report.editorialValidation.valid, true);
    assert.equal(report.inlineLinksValidation.valid, true);
    assert.equal(report.structureChecks.valid, true);
    assert.equal(report.overallValidForDraftReview, true);
    assert.equal(report.inlineLinksValidation.budget.uniqueEditorialTargetIds.length, 2);
    assert.equal(report.inlineLinksValidation.budget.exceedsLimit, false);
    assert.equal(report.articleAutoModified, false);
    assert.equal(report.autoPublished, false);
  });

  // 6. Destino draft rechazado
  await runTest('3G-06', 'Destino en estado draft es rechazado por validación 3F/3G', () => {
    const draftPath = '/blog/articulo/piloto-arquitectura-de-un-proyecto-digital/';
    const liveInventory = buildSiteInventory();
    const clonedNodes = liveInventory.nodes.map((n) =>
      n.path === draftPath
        ? { ...n, status: 'draft' as const, allowsEditorialRecommendation: false, allowsStructuralLinks: false }
        : n
    );
    const draftInventory: SiteInventoryResult = {
      ...liveInventory,
      nodes: clonedNodes,
      byId: Object.fromEntries(clonedNodes.map((n) => [n.id, n])),
      byPath: Object.fromEntries(clonedNodes.map((n) => [n.path, n])),
    };
    const article = makeDraftArticle({
      content: [
        { type: 'heading', level: 2, text: 'Sección' },
        {
          type: 'paragraph',
          text: 'Referencia a piloto no publicado.',
          segments: [
            { type: 'text', text: 'Referencia a ' },
            {
              type: 'link',
              id: 'lnk-draft',
              anchorText: 'arquitectura básica piloto',
              targetPath: draftPath,
              relationType: 'editorial_contextual',
            },
            { type: 'text', text: '.' },
          ],
        },
      ],
    });
    const report = validateDraftArticlePackage(article, { inventory: draftInventory });
    assert.equal(report.inlineLinksValidation.valid, false);
    assert.ok(report.inlineLinksValidation.issues.some((i) => i.code === 'DRAFT_INLINE_TARGET'));
    assert.equal(report.overallValidForDraftReview, false);
  });

  // 7. Destino inexistente rechazado
  await runTest('3G-07', 'Destino inexistente en inventario 3A es rechazado', () => {
    const article = makeDraftArticle({
      content: [
        { type: 'heading', level: 2, text: 'Sección' },
        {
          type: 'paragraph',
          text: 'Enlace a ruta inventada.',
          segments: [
            { type: 'text', text: 'Enlace a ' },
            {
              type: 'link',
              id: 'lnk-missing',
              anchorText: 'guía inexistente de ejemplo',
              targetPath: '/blog/articulo/esta-url-no-existe/',
              relationType: 'editorial_contextual',
            },
            { type: 'text', text: '.' },
          ],
        },
      ],
    });
    const report = validateDraftArticlePackage(article);
    assert.equal(report.inlineLinksValidation.valid, false);
    assert.ok(report.inlineLinksValidation.issues.some((i) => i.code === 'MISSING_INLINE_TARGET'));
  });

  // 8. Exceso del límite de 4 destinos editoriales
  await runTest('3G-08', 'Más de 4 destinos editoriales únicos activa ARTICLE_EDITORIAL_BUDGET_EXCEEDED', () => {
    const article = makeDraftArticle({
      relatedArticleSlugs: ['como-disenar-un-proyecto-digital-desde-cero', 'modelos-de-negocio-online'],
      content: [
        { type: 'heading', level: 2, text: 'Sección' },
        {
          type: 'paragraph',
          text: 'Enlaces a cinco destinos distintos entre cuerpo y relacionados.',
          segments: [
            {
              type: 'link',
              id: 'lnk-1',
              anchorText: 'estrategia de contenidos para un blog',
              targetPath: '/blog/articulo/estrategia-de-contenidos-para-un-blog-desde-cero/',
              relationType: 'editorial_contextual',
            },
            { type: 'text', text: ', ' },
            {
              type: 'link',
              id: 'lnk-2',
              anchorText: 'fundamentos de marketing digital',
              targetPath: '/blog/articulo/que-es-el-marketing-digital/',
              relationType: 'editorial_contextual',
            },
            { type: 'text', text: ' y ' },
            {
              type: 'link',
              id: 'lnk-3',
              anchorText: 'arquitectura de sistemas digitales',
              targetPath: '/sistemas-digitales/',
              relationType: 'commercial_bridge',
            },
            { type: 'text', text: '.' },
          ],
        },
      ],
    });
    const report = validateDraftArticlePackage(article);
    assert.equal(report.inlineLinksValidation.budget.uniqueEditorialTargetIds.length, 5);
    assert.equal(report.inlineLinksValidation.budget.exceedsLimit, true);
    assert.ok(
      report.inlineLinksValidation.issues.some((i) => i.code === 'ARTICLE_EDITORIAL_BUDGET_EXCEEDED')
    );
  });

  // 9. Detección de duplicados entre cuerpo y relatedArticleSlugs
  await runTest('3G-09', 'Duplicado entre cuerpo inline y relatedArticleSlugs es detectado', () => {
    const article = makeDraftArticle({
      relatedArticleSlugs: ['estrategia-de-contenidos-para-un-blog-desde-cero'],
    });
    const report = validateDraftArticlePackage(article);
    assert.equal(report.inlineLinksValidation.valid, false);
    assert.ok(
      report.inlineLinksValidation.issues.some((i) => i.code === 'DUPLICATE_BODY_AND_RELATED_TARGET')
    );
  });

  // 10. Enlaces entrantes permanecen en estado proposed sin modificar artículos existentes
  await runTest('3G-10', 'Enlaces entrantes permanecen estrictamente status: proposed', () => {
    const pkg = executeEditorialPreflightForWorkflow({
      provisionalTitle: 'Cómo estructurar una newsletter editorial para retener lectores',
      topicDescription:
        'Guía práctica para diseñar una newsletter conectada al blog y a los contenidos publicados.',
      editorialCategory: 'marketing-y-desarrollo-de-audiencias',
      primaryKeyword: 'newsletter editorial',
      secondaryKeywords: ['email marketing', 'audiencia propia', 'marketing digital'],
      searchIntent: 'informational',
      articleObjective: 'Ayudar a crear un canal directo propio junto al blog.',
      proposedContentType: 'guide',
    });
    assert.ok(pkg.preflightReport.inboundLinks.every((item) => item.status === 'proposed'));
  });

  // 11. Artículo sin aprobación de Preflight bloqueado antes de redactar
  await runTest('3G-11', 'Compuerta 1 bloquea redacción sin aprobación humana de Preflight y exige orden estricto', () => {
    const initial = createInitialWorkflowState('Nuevo artículo de prueba');
    assert.equal(getWorkflowStage(initial), 'preflight_pending_approval');

    const blockedDraft = assertCanProceedToDrafting(initial, 'ready_for_editorial_approval');
    assert.equal(blockedDraft.allowed, false);
    assert.equal(blockedDraft.currentStage, 'blocked');

    assert.throws(() =>
      recordDraftApproval(initial, {
        approvedBy: 'Editor FG Perspectiva',
        approvedAt: '2026-12-29T12:00:00Z',
      })
    );

    const afterPreflight = recordPreflightApproval(initial, {
      approvedBy: 'Editor FG Perspectiva',
      approvedAt: '2026-12-29T12:00:00Z',
    });
    assert.equal(assertCanProceedToDrafting(afterPreflight, 'ready_for_editorial_approval').allowed, true);
    assert.equal(assertCanProceedToDrafting(afterPreflight, 'possible_overlap').allowed, false);
  });

  // 12. Artículo redactado sin aprobación final / autorización bloqueado antes de publicar
  await runTest('3G-12', 'Compuertas 2 y 3 bloquean preparación y publicación sin aprobaciones independientes', () => {
    const s0 = createInitialWorkflowState('Artículo controlado');
    const s1 = recordPreflightApproval(s0, {
      approvedBy: 'Editor FG Perspectiva',
      approvedAt: '2026-12-29T12:00:00Z',
    });
    assert.equal(assertCanProceedToPublishPrep(s1, true).allowed, false);
    assert.equal(assertCanPublish(s1, makeDraftArticle()).allowed, false);

    assert.throws(() =>
      recordPublishAuthorization(s1, {
        approvedBy: 'Editor FG Perspectiva',
        approvedAt: '2026-12-29T13:00:00Z',
      })
    );

    const s2 = recordDraftApproval(s1, {
      approvedBy: 'Editor FG Perspectiva',
      approvedAt: '2026-12-29T12:30:00Z',
    });
    assert.equal(assertCanProceedToPublishPrep(s2, true).allowed, true);
    assert.equal(assertCanProceedToPublishPrep(s2, false).allowed, false);
    assert.equal(assertCanPublish(s2, makeDraftArticle()).allowed, false);

    // Con status: draft aún bloquea publicación aunque tenga las 3 aprobaciones
    const s3 = recordPublishAuthorization(s2, {
      approvedBy: 'Editor FG Perspectiva',
      approvedAt: '2026-12-29T13:00:00Z',
    });
    const draftBlocked = assertCanPublish(s3, makeDraftArticle({ status: 'draft' }));
    assert.equal(draftBlocked.allowed, false);
    assert.ok(draftBlocked.reasons.some((r) => r.includes('REVIEW_REQUIRED_BEFORE_PUBLISH')));

    // Con status: in_review y 3 aprobaciones humanas explícitas pasa
    const inReviewReady = assertCanPublish(s3, makeDraftArticle({ status: 'in_review' }));
    assert.equal(inReviewReady.allowed, true);
  });

  // 13. Validación final determinista y reproducible + compatibilidad con los 12 artículos reales
  await runTest('3G-13', 'Validación determinista/reproducible y compatibilidad con los 12 artículos reales', async () => {
    const sample = makeDraftArticle();
    const run1 = validateDraftArticlePackage(sample);
    const run2 = validateDraftArticlePackage(sample);
    assert.equal(JSON.stringify(run1), JSON.stringify(run2));

    const slugs = Object.keys(BLOG_ARTICLE_LOADERS);
    assert.equal(slugs.length, 12);
    for (const slug of slugs) {
      const article = await BLOG_ARTICLE_LOADERS[slug]();
      const report = validateDraftArticlePackage(article);
      assert.equal(report.editorialValidation.valid, true, `${slug} falló editorialValidation`);
      assert.equal(report.inlineLinksValidation.valid, true, `${slug} falló inlineLinksValidation`);
      assert.equal(report.inlineLinksValidation.budget.exceedsLimit, false, `${slug} superó presupuesto`);
    }
  });

  // CLI end-to-end (sin archivos temporales)
  await runTest('3G-CLI', 'CLI local (snapshot, preflight, validate, gate) responde deterministamente', () => {
    const snap = runCli(['snapshot']);
    assert.equal(snap.status, 0, snap.stderr);
    const snapJson = JSON.parse(snap.stdout);
    assert.equal(snapJson.editorialCategories.length, 6);
    assert.equal(snapJson.books.length, 23);

    const pf = runCli(['preflight'], {
      provisionalTitle: 'Cómo estructurar una newsletter editorial para retener lectores',
      topicDescription: 'Guía práctica para vincular una newsletter propia con los artículos del blog.',
      editorialCategory: 'marketing-y-desarrollo-de-audiencias',
      primaryKeyword: 'newsletter editorial',
      searchIntent: 'informational',
      articleObjective: 'Crear un canal propio de retención de lectores.',
      proposedContentType: 'guide',
    });
    assert.equal(pf.status, 0, pf.stderr);
    const pfJson = JSON.parse(pf.stdout);
    assert.equal(pfJson.executionSource, 'local_deterministic_3A_3B_3C_3E');
    assert.equal(pfJson.workflowGateStatus.allowed, false);

    const val = runCli(['validate', '--strict'], makeDraftArticle());
    assert.equal(val.status, 0, val.stderr);
    const valJson = JSON.parse(val.stdout);
    assert.equal(valJson.overallValidForDraftReview, true);

    const gateBlocked = runCli(
      ['gate', '--action', 'draft', '--decision', 'ready_for_editorial_approval'],
      createInitialWorkflowState('Prueba CLI')
    );
    assert.equal(gateBlocked.status, 2);
    const gateJson = JSON.parse(gateBlocked.stdout);
    assert.equal(gateJson.allowed, false);
  });

  const passedCount = results.filter((r) => r.passed).length;
  console.log(`\nResumen Etapa 3G: ${passedCount}/${results.length} pruebas superadas.`);
  if (passedCount !== results.length) {
    process.exitCode = 1;
  }
}

main();
