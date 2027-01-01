import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSiteInventory } from './siteInventory.ts';
import { buildLinkRegistry } from './linkRegistry.ts';
import { runHtmlLinkAudit } from './htmlLinkAudit.ts';
import { runEditorialPreflight } from './editorialPreflight.ts';
import type { SiteInventoryResult } from './types.ts';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(SCRIPT_DIR, '..');

function runTempHtmlAuditCase(htmlBody: string, routeRelFile: string) {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fg-audit-test-'));
  try {
    const tmpDist = path.join(tmpRoot, 'dist');
    const filePath = path.join(tmpDist, routeRelFile);
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const fullHtml = `<!doctype html><html lang="es"><head><title>Test</title></head><body><header><a href="/">Inicio</a></header><main>${htmlBody}</main><footer><a href="/contacto/">Contacto</a></footer></body></html>`;
    fs.writeFileSync(filePath, fullHtml, 'utf-8');

    // Crear páginas destino mínimas para que no fallen por broken_target
    for (const rel of ['index.html', 'contacto/index.html']) {
      const targetFile = path.join(tmpDist, rel);
      fs.mkdirSync(path.dirname(targetFile), { recursive: true });
      if (!fs.existsSync(targetFile)) {
        fs.writeFileSync(targetFile, '<!doctype html><html><body><main></main></body></html>', 'utf-8');
      }
    }

    return runHtmlLinkAudit({
      projectRoot: tmpRoot,
      distDirRelative: 'dist',
    });
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
}

function main() {
  const inventory = buildSiteInventory();
  const registry = buildLinkRegistry(inventory);
  const results: Array<{ id: string; group: '3D' | '3E'; passed: boolean; detail: string }> = [];

  const check = (group: '3D' | '3E', id: string, fn: () => string) => {
    try {
      const detail = fn();
      results.push({ id, group, passed: true, detail });
      console.log(`PASS [${group}] ${id}: ${detail}`);
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      results.push({ id, group, passed: false, detail });
      console.error(`FAIL [${group}] ${id}: ${detail}`);
    }
  };

  // ---------------------------------------------------------------------------
  // PARTE A — Pruebas del ajuste correctivo Etapa 3D
  // ---------------------------------------------------------------------------
  const realAudit = runHtmlLinkAudit({
    projectRoot: PROJECT_ROOT,
    distDirRelative: 'dist',
    inventory,
    registry,
  });

  check('3D', '3D-1: 7 enlaces activos <nav> + aria-current="page" como observation', () => {
    const activeObs = realAudit.issues.filter(
      (i) => i.ruleId === 'ACTIVE_NAV_CURRENT_PAGE_LINK' && i.severity === 'observation'
    );
    const critErrors = realAudit.issues.filter((i) => i.severity === 'critical_error');
    assert.equal(activeObs.length, 7, `Esperados 7 observation ACTIVE_NAV_CURRENT_PAGE_LINK, obtenidos ${activeObs.length}`);
    assert.equal(realAudit.summary.activeNavCurrentPageLinksCount, 7);
    assert.equal(critErrors.length, 0, `Esperados 0 critical_error, obtenidos ${critErrors.length}`);
    assert.equal(realAudit.rulesEngineOnDetected.valid, true);
    assert.equal(realAudit.rulesEngineOnDetected.summary.errorCount, 0);
    return `7/7 observation, critical_error=0, rulesEngineOnDetected.valid=true`;
  });

  check('3D', '3D-2a: Autoenlace editorial accidental en <p> sigue siendo critical_error', () => {
    const artPath = 'blog/articulo/modelos-de-negocio-online/index.html';
    const res = runTempHtmlAuditCase(
      '<p>Revisa <a href="/blog/articulo/modelos-de-negocio-online/">este mismo artículo</a>.</p>',
      artPath
    );
    const selfErrs = res.issues.filter(
      (i) => i.severity === 'critical_error' && i.ruleId === 'RULES_3C_INCOMPATIBLE_RELATION_TYPE'
    );
    assert.ok(selfErrs.length >= 1, 'El autoenlace accidental en <p> debe producir critical_error');
    return `critical_error detectado (${selfErrs[0].ruleId})`;
  });

  check('3D', '3D-2b: Autoenlace en <p> con aria-current="page" fuera de <nav> sigue siendo critical_error', () => {
    const artPath = 'blog/articulo/modelos-de-negocio-online/index.html';
    const res = runTempHtmlAuditCase(
      '<p><a href="/blog/articulo/modelos-de-negocio-online/" aria-current="page">Enlace fuera de nav</a></p>',
      artPath
    );
    const selfErrs = res.issues.filter(
      (i) => i.severity === 'critical_error' && i.ruleId === 'RULES_3C_INCOMPATIBLE_RELATION_TYPE'
    );
    assert.ok(selfErrs.length >= 1, 'aria-current="page" fuera de <nav> no debe eximir el autoenlace');
    return `critical_error detectado correctamente`;
  });

  check('3D', '3D-2c: Autoenlace dentro de <nav> SIN aria-current="page" sigue siendo critical_error', () => {
    const catPath = 'blog/categoria/contenidos-blogging-y-seo/index.html';
    const res = runTempHtmlAuditCase(
      '<nav aria-label="Test"><a href="/blog/categoria/contenidos-blogging-y-seo/">Categoría sin aria-current</a></nav>',
      catPath
    );
    const selfErrs = res.issues.filter(
      (i) => i.severity === 'critical_error' && i.ruleId === 'RULES_3C_INCOMPATIBLE_RELATION_TYPE'
    );
    assert.ok(selfErrs.length >= 1, 'Autoenlace en <nav> sin aria-current="page" debe seguir siendo critical_error');
    return `critical_error detectado correctamente`;
  });

  check('3D', '3D-3: Enlaces globales legítimos mantienen comportamiento exacto', () => {
    assert.equal(realAudit.summary.declaredGlobalNavFound, 15);
    assert.equal(realAudit.summary.declaredGlobalNavNotFound, 0);
    assert.equal(realAudit.summary.headerInternalOccurrences, 638);
    assert.equal(realAudit.summary.footerInternalOccurrences, 522);
    return `globalNav=15/15, header=638, footer=522`;
  });

  check('3D', '3D-4: Integridad de dist/ intacta (sin cambios en HTML público)', () => {
    assert.equal(realAudit.distUnchanged, true);
    assert.equal(realAudit.summary.htmlFilesInspected, 58);
    return `distUnchanged=true, files=58, sha256=${realAudit.integrityAfter.combinedSha256.slice(0, 16)}...`;
  });

  // ---------------------------------------------------------------------------
  // PARTE B — 16 Pruebas obligatorias Etapa 3E (Editorial Preflight)
  // ---------------------------------------------------------------------------
  const ctx = { inventory, registry, audit3D: realAudit };

  check('3E', '3E-01: Propuesta de tema completamente nuevo (categoría IA poblada)', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Criterios de privacidad local y retención de datos al documentar procesos técnicos',
        topicDescription: 'Cómo evaluar si una herramienta de conocimiento debe almacenar archivos en local, cifrar copias y limitar la exposición de datos personales en proyectos pequeños.',
        editorialCategory: 'inteligencia-artificial-y-productividad',
        primaryKeyword: 'privacidad local documentacion tecnica',
        secondaryKeywords: ['retencion de datos', 'copias locales'],
        searchIntent: 'informational',
        articleObjective: 'Ofrecer una guía práctica para reducir exposición de datos al usar herramientas digitales de productividad.',
        proposedContentType: 'guide',
      },
      ctx
    );
    assert.equal(r.overlapAnalysis.overallAssessment, 'new_editorial_opportunity');
    assert.equal(r.categoryEvaluation.isEmptyCategory, false);
    assert.equal(r.categoryEvaluation.recommendedCategorySlug, 'inteligencia-artificial-y-productividad');
    assert.equal(r.decision, 'ready_for_editorial_approval');
    assert.equal(r.autoApproved, false);
    assert.equal(r.requiresHumanApproval, true);
    return `assessment=${r.overlapAnalysis.overallAssessment}, decision=${r.decision}, role=${r.roleClassification.role}`;
  });

  check('3E', '3E-02: Tema muy similar a artículo existente con intención diferente', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Cómo monetizar un blog paso a paso con afiliados e infoproductos',
        topicDescription: 'Estrategia práctica para generar ingresos en un blog ya creado comparando afiliación y productos digitales.',
        primaryKeyword: 'monetizar un blog',
        secondaryKeywords: ['ingresos con blog', 'afiliacion para blogs'],
        searchIntent: 'commercial_investigation',
        articleObjective: 'Ayudar al lector a evaluar vías de monetización tras diseñar su blog.',
        proposedContentType: 'guide',
      },
      ctx
    );
    assert.notEqual(r.overlapAnalysis.overallAssessment, 'possible_duplication');
    assert.notEqual(r.overlapAnalysis.overallAssessment, 'possible_cannibalization');
    assert.ok(
      r.overlapAnalysis.overallAssessment === 'thematic_complementarity' ||
        r.overlapAnalysis.overallAssessment === 'expansion_of_existing' ||
        r.overlapAnalysis.overallAssessment === 'new_editorial_opportunity',
      `Evaluación inesperada: ${r.overlapAnalysis.overallAssessment}`
    );
    assert.equal(r.overlapAnalysis.basedOnSearchConsole, false);
    return `assessment=${r.overlapAnalysis.overallAssessment}, decision=${r.decision}, searchConsole=false`;
  });

  check('3E', '3E-03: Propuesta con posible duplicidad', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Cómo diseñar un proyecto digital desde cero: de la idea a una estructura viable',
        topicDescription: 'Un marco en cinco decisiones para transformar una idea amplia en un proyecto digital coherente y sostenible.',
        primaryKeyword: 'diseñar un proyecto digital desde cero',
        secondaryKeywords: ['arquitectura digital', 'estrategia digital'],
        searchIntent: 'procedural',
        articleObjective: 'Explicar paso a paso cómo estructurar un proyecto digital desde cero.',
        proposedContentType: 'guide',
      },
      ctx
    );
    assert.equal(r.overlapAnalysis.overallAssessment, 'possible_duplication');
    assert.equal(r.decision, 'possible_overlap');
    assert.equal(r.overlapAnalysis.matches[0]?.searchConsoleConfirmed, false);
    return `assessment=${r.overlapAnalysis.overallAssessment}, score=${r.overlapAnalysis.highestSimilarityScore}, decision=${r.decision}`;
  });

  check('3E', '3E-04: Propuesta con posible canibalización preventiva', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Qué es el marketing digital y sus funciones esenciales para negocios online',
        topicDescription: 'Explicación de los conceptos clave del marketing digital, medios propios, ganados y pagados.',
        primaryKeyword: 'marketing digital funciones',
        secondaryKeywords: ['medios propios', 'canales digitales'],
        searchIntent: 'informational',
        articleObjective: 'Definir qué es el marketing digital para principiantes en proyectos online.',
        proposedContentType: 'analysis',
      },
      ctx
    );
    assert.ok(
      r.overlapAnalysis.overallAssessment === 'possible_cannibalization' ||
        r.overlapAnalysis.overallAssessment === 'possible_duplication',
      `Esperado overlap preventivo, obtenido ${r.overlapAnalysis.overallAssessment}`
    );
    assert.equal(r.decision, 'possible_overlap');
    return `assessment=${r.overlapAnalysis.overallAssessment}, score=${r.overlapAnalysis.highestSimilarityScore}`;
  });

  check('3E', '3E-05: Propuesta que complementa un artículo pilar', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Checklist de revisión para validar tu calendario editorial mensual',
        topicDescription: 'Lista operativa para comprobar coherencia, ritmo y cobertura antes de aprobar publicaciones del mes.',
        editorialCategory: 'contenidos-blogging-y-seo',
        primaryKeyword: 'checklist calendario editorial',
        secondaryKeywords: ['plan editorial', 'revision mensual'],
        searchIntent: 'procedural',
        articleObjective: 'Aportar una verificación concreta que apoye la estrategia de contenidos del blog.',
        proposedContentType: 'checklist',
      },
      ctx
    );
    assert.ok(r.roleClassification.role === 'supporting' || r.roleClassification.role === 'complementary');
    assert.ok(r.roleClassification.relatedPillarCandidates.length >= 1);
    return `role=${r.roleClassification.role}, pilares=${r.roleClassification.relatedPillarCandidates.length}`;
  });

  check('3E', '3E-06: Propuesta sin información suficiente', () => {
    const r = runEditorialPreflight({ provisionalTitle: 'Ideas digitales' }, ctx);
    assert.equal(r.decision, 'insufficient_information');
    assert.ok(r.proposal.missingFields.length >= 4);
    assert.ok(r.proposal.completenessScore < 50);
    return `decision=${r.decision}, missing=${r.proposal.missingFields.length}, score=${r.proposal.completenessScore}%`;
  });

  check('3E', '3E-07: Propuesta asignada a categoría editorial existente', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Hábitos de enfoque profundo para sostener proyectos de un solo fundador',
        topicDescription: 'Cómo organizar bloques de trabajo, gestionar energía y evitar dispersión como emprendedor independiente.',
        editorialCategory: 'emprendimiento-y-desarrollo-personal',
        primaryKeyword: 'habitos de enfoque solopreneur',
        searchIntent: 'procedural',
        articleObjective: 'Fortalecer la constancia operativa en proyectos independientes.',
        proposedContentType: 'guide',
      },
      ctx
    );
    assert.equal(r.categoryEvaluation.isExplicitlyProvidedValid, true);
    assert.equal(r.categoryEvaluation.recommendedCategorySlug, 'emprendimiento-y-desarrollo-personal');
    return `categoria=${r.categoryEvaluation.recommendedCategorySlug}, valida=true`;
  });

  check('3E', '3E-08: Propuesta ambigua entre más de una categoría', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Cómo usar email marketing para monetizar una audiencia editorial con infoproductos',
        topicDescription: 'Conexión entre captación de suscriptores por correo, nutrición de lectores y venta rentable de productos digitales.',
        primaryKeyword: 'email marketing monetizar audiencia',
        searchIntent: 'commercial_investigation',
        articleObjective: 'Conectar desarrollo de audiencias con modelos de ingresos recurrentes.',
        proposedContentType: 'analysis',
      },
      ctx
    );
    assert.equal(r.categoryEvaluation.isAmbiguous, true);
    assert.ok(r.categoryEvaluation.alternativeCategories.length >= 1);
    return `ambigua=true, principal=${r.categoryEvaluation.recommendedCategorySlug}, alt=${r.categoryEvaluation.alternativeCategories[0]?.categorySlug}`;
  });

  check('3E', '3E-09: Propuesta con cuatro destinos editoriales pertinentes (tope exacto)', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Cómo organizar la estrategia, contenidos, marketing y monetización de un ecosistema digital',
        topicDescription: 'Integración de arquitectura de proyecto digital, estrategia de contenidos, marketing digital y modelos de negocio online en una misma hoja de ruta.',
        editorialCategory: 'estrategia-y-arquitectura-digital',
        primaryKeyword: 'ecosistema digital conectado',
        secondaryKeywords: ['estrategia digital', 'marketing digital', 'modelos de negocio online', 'blogging'],
        searchIntent: 'procedural',
        articleObjective: 'Mostrar cómo se conectan las cuatro áreas editoriales de FG Perspectiva.',
        proposedContentType: 'pillar_overview',
      },
      ctx
    );
    assert.equal(r.outboundLinks.editorialDestinationsUsed, 4);
    assert.equal(r.outboundLinks.remainingEditorialBudget, 0);
    assert.equal(new Set(r.outboundLinks.suggestions.map((s) => s.nodeId)).size, 4);
    return `usados=${r.outboundLinks.editorialDestinationsUsed}/4, unicos=4`;
  });

  check('3E', '3E-10: Propuesta con menos de cuatro destinos pertinentes (no rellena artificialmente)', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Ergonomía visual y tipografía serena para reducir fatiga de lectura en escritorio',
        topicDescription: 'Interlineado, contraste de papel y descanso ocular durante sesiones largas de estudio individual.',
        editorialCategory: 'emprendimiento-y-desarrollo-personal',
        primaryKeyword: 'ergonomia visual lectura',
        searchIntent: 'informational',
        articleObjective: 'Mejorar la comodidad física al leer documentos largos en pantalla.',
        proposedContentType: 'analysis',
      },
      ctx
    );
    assert.ok(r.outboundLinks.editorialDestinationsUsed < 4, `No debería rellenar hasta 4; obtuvo ${r.outboundLinks.editorialDestinationsUsed}`);
    return `usados=${r.outboundLinks.editorialDestinationsUsed}/4 (sin relleno artificial)`;
  });

  check('3E', '3E-11: Exclusión estricta de artículos en estado draft', () => {
    const draftPath = '/blog/articulo/piloto-flujo-de-revision-humana-con-ia/';
    const clonedNodes = inventory.nodes.map((n) =>
      n.path === draftPath
        ? { ...n, status: 'draft' as const, allowsEditorialRecommendation: false, allowsStructuralLinks: false }
        : n
    );
    const draftInventory: SiteInventoryResult = {
      ...inventory,
      nodes: clonedNodes,
      byId: Object.fromEntries(clonedNodes.map((n) => [n.id, n])),
      byPath: Object.fromEntries(clonedNodes.map((n) => [n.path, n])),
    };
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Flujo de revisión humana para borradores asistidos con inteligencia artificial',
        topicDescription: 'Verificación de textos creados con ayuda de IA y criterios de publicación responsable.',
        editorialCategory: 'inteligencia-artificial-y-productividad',
        primaryKeyword: 'revision humana borradores ia',
        searchIntent: 'procedural',
        articleObjective: 'Establecer una guardia de revisión humana.',
        proposedContentType: 'guide',
        candidateOutboundPaths: [draftPath],
      },
      { inventory: draftInventory, registry }
    );
    const rejectedDraft = r.outboundLinks.rejectedCandidates.find(
      (c) => c.reason === 'draft_excluded'
    );
    assert.ok(rejectedDraft, 'Debe rechazar el borrador piloto como draft_excluded');
    assert.ok(
      !r.outboundLinks.suggestions.some((s) => s.path === draftPath),
      'Ningún artículo draft simulado puede aparecer en sugerencias'
    );
    assert.ok(r.overlapAnalysis.excludedUnpublishedMatches.length >= 1);
    return `draft_excluded verificado, excluidos_de_overlap=${r.overlapAnalysis.excludedUnpublishedMatches.length}`;
  });

  check('3E', '3E-12: Exclusión estricta de contenidos archivados', () => {
    const archivedPath = '/blog/articulo/modelos-de-negocio-online/';
    const clonedNodes = inventory.nodes.map((n) =>
      n.path === archivedPath
        ? { ...n, status: 'archived' as const, allowsEditorialRecommendation: false, allowsStructuralLinks: false }
        : n
    );
    const archivedInventory: SiteInventoryResult = {
      ...inventory,
      nodes: clonedNodes,
      byId: Object.fromEntries(clonedNodes.map((n) => [n.id, n])),
      byPath: Object.fromEntries(clonedNodes.map((n) => [n.path, n])),
    };
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Comparativa de ingresos digitales por suscripción',
        topicDescription: 'Evaluación de modelos recurrentes frente a ventas puntuales.',
        primaryKeyword: 'ingresos digitales suscripcion',
        searchIntent: 'comparative',
        articleObjective: 'Comparar modelos de ingreso sostenible.',
        candidateOutboundPaths: [archivedPath],
      },
      { inventory: archivedInventory, registry }
    );
    const rejectedArchived = r.outboundLinks.rejectedCandidates.find(
      (c) => c.reason === 'archived_excluded'
    );
    assert.ok(rejectedArchived, 'Debe rechazar destino archivado como archived_excluded');
    return `archived_excluded verificado (${archivedPath})`;
  });

  check('3E', '3E-13: Exclusión de rutas inexistentes', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Planificación trimestral de activos digitales',
        topicDescription: 'Organización de metas editoriales y revisión de prioridades.',
        primaryKeyword: 'planificacion trimestral activos digitales',
        searchIntent: 'procedural',
        articleObjective: 'Definir un ciclo trimestral realista.',
        candidateOutboundPaths: ['/ruta-que-no-existe-en-fg/'],
      },
      ctx
    );
    const missing = r.outboundLinks.rejectedCandidates.find(
      (c) => c.reason === 'missing_in_inventory'
    );
    assert.ok(missing, 'Debe rechazar rutas inexistentes como missing_in_inventory');
    return `missing_in_inventory verificado`;
  });

  check('3E', '3E-14: Detección de posibles enlaces entrantes (solo proposed)', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Cómo medir la sostenibilidad de tu estrategia de contenidos y audiencias',
        topicDescription: 'Indicadores cualitativos para evaluar si un blog y su marketing digital atraen lectores recurrentes.',
        editorialCategory: 'contenidos-blogging-y-seo',
        primaryKeyword: 'sostenibilidad estrategia de contenidos',
        secondaryKeywords: ['marketing digital', 'desarrollo de audiencias'],
        searchIntent: 'procedural',
        articleObjective: 'Ofrecer criterios de seguimiento sin caer en métricas vanidosas.',
        proposedContentType: 'guide',
      },
      ctx
    );
    assert.ok(r.inboundLinks.length >= 1, 'Debe sugerir al menos un enlace entrante');
    assert.ok(r.inboundLinks.every((l) => l.status === 'proposed'));
    return `entrantes=${r.inboundLinks.length}, todos con status='proposed'`;
  });

  check('3E', '3E-15: Aplicación estricta del presupuesto editorial de 3C (máximo 4)', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Arquitectura completa de activos digitales, marketing y monetización online',
        topicDescription: 'Síntesis transversal de estrategia digital, contenidos, marketing digital y modelos de negocio online.',
        editorialCategory: 'estrategia-y-arquitectura-digital',
        primaryKeyword: 'arquitectura activos digitales',
        searchIntent: 'procedural',
        articleObjective: 'Integrar los fundamentos editoriales y sistemas digitales.',
        proposedContentType: 'pillar_overview',
        candidateOutboundPaths: [
          '/blog/articulo/como-disenar-un-proyecto-digital-desde-cero/',
          '/blog/articulo/estrategia-de-contenidos-para-un-blog-desde-cero/',
          '/blog/articulo/que-es-el-marketing-digital/',
          '/blog/articulo/modelos-de-negocio-online/',
          '/sistemas-digitales/',
        ],
      },
      ctx
    );
    assert.equal(r.outboundLinks.editorialDestinationsUsed, 4);
    const exceeded = r.outboundLinks.rejectedCandidates.find(
      (c) => c.reason === 'budget_exceeded'
    );
    assert.ok(exceeded, 'El 5º destino editorial debe rechazarse con budget_exceeded');
    return `usados=4/4, 5º rechazado (${exceeded.targetInput})`;
  });

  check('3E', '3E-16: Rechazo de anchors artificiales, genéricos y destinos irrelevantes', () => {
    const r = runEditorialPreflight(
      {
        provisionalTitle: 'Cómo aplicar rutinas de lectura técnica sin distracciones',
        topicDescription: 'Organización de sesiones de lectura profunda para estudiar documentación digital.',
        editorialCategory: 'emprendimiento-y-desarrollo-personal',
        primaryKeyword: 'rutinas de lectura tecnica',
        searchIntent: 'procedural',
        articleObjective: 'Mejorar la retención al estudiar guías técnicas.',
        proposedContentType: 'tutorial',
        candidateOutboundAnchors: [
          {
            targetPath: '/blog/articulo/como-disenar-un-proyecto-digital-desde-cero/',
            anchorText: 'leer más',
          },
          {
            targetPath: '/blog/articulo/que-es-el-marketing-digital/',
            anchorText: 'rutinas de lectura tecnica rutinas de lectura tecnica guia',
          },
          {
            targetPath: '/dinero-con-clickbank/',
            anchorText: 'estrategias con ClickBank',
          },
        ],
      },
      ctx
    );
    const reasons = new Set(r.outboundLinks.rejectedCandidates.map((c) => c.reason));
    assert.ok(reasons.has('generic_or_empty_anchor'), 'Debe rechazar anchor genérico');
    assert.ok(reasons.has('artificial_keyword_anchor'), 'Debe rechazar keyword stuffing');
    assert.ok(reasons.has('no_thematic_justification'), 'Debe rechazar destino comercial sin afinidad temática');
    return `rechazos verificados: generic_or_empty_anchor, artificial_keyword_anchor, no_thematic_justification`;
  });

  const failed = results.filter((r) => !r.passed);
  console.log('\n================================================================');
  console.log(`RESUMEN DE PRUEBAS: ${results.length - failed.length}/${results.length} PASADAS (${failed.length} FALLIDAS)`);
  console.log('================================================================');
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main();
