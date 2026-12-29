import { BLOG_CATEGORIES } from '../blog/categories.ts';
import { BLOG_ARTICLE_INDEX } from '../blog/articles/index.ts';
import { isArticlePublished } from '../blog/types.ts';
import { buildSiteInventory, normalizeInventoryPath } from './siteInventory.ts';
import { buildLinkRegistry } from './linkRegistry.ts';
import {
  checkRelationCompatibility,
  evaluateArticleEditorialBudget,
  isEditorialBudgetConsuming,
  isEligibleEditorialTarget,
  isGenericOrEmptyAnchor,
} from './linkRulesEngine.ts';
import {
  INTERNAL_LINKING_POLICY,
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
  type HtmlLinkAuditResult,
  type InternalLinkPlacement,
  type InternalLinkRelationType,
  type InternalPageNode,
  type LinkRegistryResult,
  type PreflightInboundLinkSuggestion,
  type PreflightOutboundLinkSuggestion,
  type PreflightRejectedCandidate,
  type SiteInventoryResult,
} from './types.ts';

export interface EditorialPreflightContext {
  inventory?: SiteInventoryResult;
  registry?: LinkRegistryResult;
  /** Resultado opcional de la Etapa 3D para enriquecer presupuestos reales y cobertura. */
  audit3D?: HtmlLinkAuditResult;
}

const SPANISH_STOPWORDS = new Set([
  'a', 'al', 'algo', 'algunas', 'algunos', 'ante', 'antes', 'aquel', 'asi', 'aun',
  'bajo', 'bien', 'cada', 'casi', 'como', 'con', 'contra', 'cual', 'cuales',
  'cuando', 'de', 'del', 'desde', 'donde', 'dos', 'durante', 'e', 'el', 'ella',
  'ellas', 'ellos', 'en', 'entre', 'era', 'es', 'esa', 'esas', 'ese', 'eso',
  'esos', 'esta', 'estas', 'este', 'esto', 'estos', 'fue', 'ha', 'han', 'hasta',
  'hay', 'la', 'las', 'le', 'les', 'lo', 'los', 'mas', 'me', 'mi', 'mis', 'misma',
  'mismo', 'muy', 'ni', 'no', 'nos', 'o', 'otra', 'otras', 'otro', 'otros', 'para',
  'pero', 'poco', 'por', 'porque', 'puede', 'pueden', 'que', 'quien', 'se', 'sea',
  'segun', 'ser', 'si', 'sin', 'sobre', 'solo', 'son', 'su', 'sus', 'tal', 'tambien',
  'te', 'tener', 'ti', 'tiene', 'tienen', 'todo', 'todos', 'tu', 'tus', 'un', 'una',
  'unas', 'uno', 'unos', 'usted', 'y', 'ya', 'cero', 'practica', 'practico', 'guia',
  'articulo', 'post', 'completa', 'basica', 'nuevo', 'nueva', 'paso', 'dentro',
  'existen', 'funciona', 'funcionan', 'principales', 'diferencias', 'manera', 'forma',
]);

/**
 * Normalización básica sin dependencias externas para comparar raíces léxicas en español.
 */
function normalizeText(raw: string): string {
  return (raw || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\s/-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stemSpanishToken(token: string): string {
  if (token.length <= 4) return token;
  if (token.endsWith('aciones')) return token.slice(0, -7) + 'ar';
  if (token.endsWith('icion')) return token.slice(0, -5) + 'ir';
  if (token.endsWith('acion')) return token.slice(0, -5) + 'ar';
  if (token.endsWith('izar')) return token.slice(0, -2);
  if (token.endsWith('izado') || token.endsWith('izada')) return token.slice(0, -3);
  if (token.endsWith('amiento')) return token.slice(0, -7);
  if (token.endsWith('imiento')) return token.slice(0, -7);
  if (token.endsWith('mente')) return token.slice(0, -5);
  if (token.endsWith('idades')) return token.slice(0, -6);
  if (token.endsWith('idad')) return token.slice(0, -4);
  if (token.endsWith('es') && token.length > 5 && !token.endsWith('tes')) {
    return token.slice(0, -2);
  }
  if (token.endsWith('s') && token.length > 4) {
    return token.slice(0, -1);
  }
  if (token.endsWith('ar') || token.endsWith('er') || token.endsWith('ir')) {
    if (token.length > 5) return token.slice(0, -2);
  }
  return token;
}

function tokenizeContent(raw: string): string[] {
  const normalized = normalizeText(raw);
  if (!normalized) return [];
  return normalized
    .split(/[\s/-]+/)
    .filter((tok) => tok.length >= 3 && !SPANISH_STOPWORDS.has(tok));
}

function toStemSet(raw: string): Set<string> {
  return new Set(tokenizeContent(raw).map(stemSpanishToken));
}

function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection += 1;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : Number((intersection / union).toFixed(3));
}

function overlapCoefficient(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection += 1;
  }
  const minSize = Math.min(a.size, b.size);
  return minSize === 0 ? 0 : Number((intersection / minSize).toFixed(3));
}

function getSharedDisplayTerms(rawA: string, rawB: string): string[] {
  const mapA = new Map<string, string>();
  for (const tok of tokenizeContent(rawA)) {
    const stem = stemSpanishToken(tok);
    if (!mapA.has(stem)) mapA.set(stem, tok);
  }
  const shared = new Set<string>();
  for (const tok of tokenizeContent(rawB)) {
    const stem = stemSpanishToken(tok);
    if (mapA.has(stem)) shared.add(mapA.get(stem)!);
  }
  return Array.from(shared).sort();
}

function normalizeSearchIntent(raw?: string): EditorialSearchIntent {
  if (!raw || !raw.trim()) return 'unspecified';
  const n = normalizeText(raw);
  if (
    n === 'informational' ||
    n.includes('informacional') ||
    n.includes('informativ') ||
    n.includes('educativ') ||
    n.includes('definicion') ||
    n.includes('explicacion')
  ) {
    return 'informational';
  }
  if (
    n === 'procedural' ||
    n.includes('procedimental') ||
    n.includes('tutorial') ||
    n.includes('practica') ||
    n.includes('paso a paso') ||
    n.includes('implementacion') ||
    n.includes('como hacer') ||
    n.includes('como crear')
  ) {
    return 'procedural';
  }
  if (
    n === 'comparative' ||
    n.includes('comparativ') ||
    n.includes('diferencias') ||
    n.includes('alternativas') ||
    n.includes('evaluacion de opciones')
  ) {
    return 'comparative';
  }
  if (
    n === 'commercial_investigation' ||
    n.includes('comercial') ||
    n.includes('investigacion comercial') ||
    n.includes('monetiz') ||
    n.includes('evaluar compra') ||
    n.includes('rentab')
  ) {
    return 'commercial_investigation';
  }
  if (
    n === 'transactional' ||
    n.includes('transaccional') ||
    n.includes('comprar') ||
    n.includes('descargar') ||
    n.includes('adquirir')
  ) {
    return 'transactional';
  }
  if (
    n === 'navigational' ||
    n.includes('navegacional') ||
    n.includes('marca') ||
    n.includes('ubicacion')
  ) {
    return 'navigational';
  }
  return 'unspecified';
}

function inferSearchIntentFromText(text: string): EditorialSearchIntent {
  const n = normalizeText(text);
  if (!n) return 'unspecified';

  if (/\b(comprar|descargar ahora|contratar|adquirir)\b/.test(n)) {
    return 'transactional';
  }
  if (/\b(vs|versus|comparativa|comparar|diferencia entre|cual elegir|alternativas|tipos de|modelos de|mejores)\b/.test(n)) {
    return 'comparative';
  }
  if (/\b(monetiz|rentabil|ganar dinero|ingresos|afiliacion|afiliados|cpa|clickbank|vender|convertir lectores|facturar|roi|comision)\b/.test(n)) {
    return 'commercial_investigation';
  }
  if (/\b(como crear|como disenar|como hacer|como construir|como organizar|como optimizar|como configurar|paso a paso|desde cero|checklist|implementar|planificar)\b/.test(n)) {
    return 'procedural';
  }
  if (/\b(que es|significado|definicion|concepto|por que|principios|fundamentos|en que consiste)\b/.test(n)) {
    return 'informational';
  }
  return 'informational';
}

function normalizeContentType(raw?: string): EditorialContentType {
  if (!raw || !raw.trim()) return 'unspecified';
  const n = normalizeText(raw);
  if (n === 'pillar_overview' || n.includes('pilar') || n.includes('pillar')) return 'pillar_overview';
  if (n === 'guide' || n.includes('guia') || n.includes('guide')) return 'guide';
  if (n === 'tutorial' || n.includes('tutorial') || n.includes('paso a paso')) return 'tutorial';
  if (n === 'comparison' || n.includes('comparativ') || n.includes('comparison')) return 'comparison';
  if (n === 'analysis' || n.includes('analisis') || n.includes('analysis')) return 'analysis';
  if (n === 'checklist' || n.includes('checklist') || n.includes('lista')) return 'checklist';
  if (n === 'faq' || n.includes('preguntas') || n.includes('faq')) return 'faq';
  if (n === 'case_study' || n.includes('caso') || n.includes('case')) return 'case_study';
  return 'unspecified';
}

/**
 * Señales temáticas de las seis categorías editoriales independientes del blog.
 * No establece equivalencias forzadas con las seis rutas comerciales.
 */
const CATEGORY_DOMAIN_SIGNALS: Readonly<Record<string, string[]>> = {
  'estrategia-y-arquitectura-digital': [
    'estrategia', 'arquitectura', 'proyecto digital', 'ecosistema', 'activos digitales',
    'estructura', 'planificacion', 'diseno de proyecto', 'hoja de ruta', 'sistemas digitales',
    'base digital', 'navegacion', 'enlazado interno',
  ],
  'contenidos-blogging-y-seo': [
    'blog', 'blogging', 'contenidos', 'contenido', 'seo', 'posicionamiento', 'editorial',
    'calendario editorial', 'palabras clave', 'intencion de busqueda', 'articulo', 'redaccion',
    'canibalizacion', 'organico', 'buscadores', 'archivo editorial', 'pilar tematico',
  ],
  'marketing-y-desarrollo-de-audiencias': [
    'marketing', 'audiencia', 'audiencias', 'trafico', 'email', 'newsletter', 'correo',
    'captacion', 'comunidad', 'distribucion', 'redes', 'retencion', 'lectores', 'medios propios',
    'canales', 'embudo', 'difusion', 'inbound', 'persuasion', 'copywriting',
  ],
  'modelos-de-negocio-y-monetizacion': [
    'modelo de negocio', 'modelos de negocio', 'monetizacion', 'monetizar', 'ingresos',
    'rentabilidad', 'afiliacion', 'afiliados', 'infoproducto', 'infoproductos', 'ebook',
    'plr', 'cpa', 'smartlink', 'clickbank', 'margen', 'suscripcion', 'recurrente', 'ventas',
  ],
  'inteligencia-artificial-y-productividad': [
    'inteligencia artificial', 'ia', 'chatgpt', 'prompt', 'prompts', 'automatizacion',
    'flujo de trabajo', 'workflow', 'productividad', 'asistente', 'revision humana',
    'generativa', 'herramientas ia', 'llms', 'optimizar tareas',
  ],
  'emprendimiento-y-desarrollo-personal': [
    'emprendimiento', 'emprendedor', 'solopreneur', 'mentalidad', 'mindset', 'habitos',
    'enfoque', 'disciplina', 'autonomia', 'energia', 'constancia', 'desarrollo personal',
    'creatividad', 'bloqueo creativo', 'toma de decisiones', 'concentracion', 'burnout',
  ],
};

function resolveExplicitCategory(rawCategory?: string) {
  if (!rawCategory || !rawCategory.trim()) return null;
  const target = normalizeText(rawCategory);
  return (
    BLOG_CATEGORIES.find(
      (cat) =>
        normalizeText(cat.slug) === target ||
        normalizeText(cat.id) === target ||
        normalizeText(cat.name) === target
    ) ?? null
  );
}

function getCategoryPublishedCounts(inventory: SiteInventoryResult): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const cat of BLOG_CATEGORIES) counts[cat.slug] = 0;
  for (const node of inventory.nodes) {
    if (node.type === 'blog_article' && node.status === 'published') {
      const catSlug = node.editorialCategories[0];
      if (catSlug && catSlug in counts) counts[catSlug] += 1;
    }
  }
  return counts;
}

function evaluateCategory(
  input: EditorialPreflightInput,
  proposalText: string,
  intent: EditorialSearchIntent,
  inventory: SiteInventoryResult
): EditorialCategoryEvaluation {
  const publishedCounts = getCategoryPublishedCounts(inventory);
  const explicit = resolveExplicitCategory(input.editorialCategory);
  const proposalNormalized = normalizeText(proposalText);
  const objectiveNormalized = normalizeText(input.articleObjective || '');

  const scored = BLOG_CATEGORIES.map((cat) => {
    const signals = CATEGORY_DOMAIN_SIGNALS[cat.slug] || [];
    let score = 0;
    const matchedSignals: string[] = [];

    for (const sig of signals) {
      const normSig = normalizeText(sig);
      const regex = new RegExp(`\\b${normSig.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      if (regex.test(proposalNormalized)) {
        score += normSig.includes(' ') ? 2.2 : 1.1;
        matchedSignals.push(sig);
      }
      if (objectiveNormalized && regex.test(objectiveNormalized)) {
        score += 0.9;
      }
    }

    // Ajuste suave por intención y objetivo editorial (evita depender solo de palabras sueltas)
    if (cat.slug === 'modelos-de-negocio-y-monetizacion' && intent === 'commercial_investigation') {
      score += 1.4;
    }
    if (cat.slug === 'contenidos-blogging-y-seo' && /\b(seo|buscador|posicionar|organico|blog)\b/.test(objectiveNormalized)) {
      score += 1.2;
    }
    if (cat.slug === 'estrategia-y-arquitectura-digital' && /\b(estructur|arquitect|organizar proyecto|ecosistema)\b/.test(objectiveNormalized)) {
      score += 1.2;
    }
    if (cat.slug === 'marketing-y-desarrollo-de-audiencias' && /\b(audiencia|captar|lector|suscriptor|trafico)\b/.test(objectiveNormalized)) {
      score += 1.2;
    }
    if (cat.slug === 'inteligencia-artificial-y-productividad' && /\b(ia|automatiz|flujo|productiv)\b/.test(objectiveNormalized)) {
      score += 1.2;
    }
    if (cat.slug === 'emprendimiento-y-desarrollo-personal' && /\b(habito|enfoque|mentalidad|autonomia|constancia)\b/.test(objectiveNormalized)) {
      score += 1.2;
    }

    // Coincidencia textual con foco de la categoría
    const catFocusOverlap = jaccardSimilarity(
      toStemSet(proposalText),
      toStemSet(`${cat.name} ${cat.editorialFocus}`)
    );
    score += catFocusOverlap * 1.8;

    return {
      cat,
      score: Number(score.toFixed(2)),
      matchedSignals: Array.from(new Set(matchedSignals)).slice(0, 5),
    };
  }).sort((a, b) => b.score - a.score || a.cat.order - b.cat.order);

  const top = scored[0];
  const second = scored[1];
  const isAmbiguous =
    second.score >= 1.5 &&
    top.score > 0 &&
    (second.score / top.score >= 0.58 ||
      top.score - second.score <= 1.2 ||
      (second.score >= 3.0 && second.score / top.score >= 0.45));

  const chosen = explicit ?? top.cat;
  const alternatives = scored
    .filter((item) => item.cat.id !== chosen.id && item.score >= 1.2)
    .slice(0, 3)
    .map((item) => ({
      categoryId: item.cat.id,
      categorySlug: item.cat.slug,
      categoryName: item.cat.name,
      score: item.score,
      reason:
        item.matchedSignals.length > 0
          ? `Señales temáticas coincidentes: ${item.matchedSignals.join(', ')}.`
          : `Afinidad con el foco editorial de "${item.cat.name}".`,
    }));

  const count = publishedCounts[chosen.slug] || 0;
  let rationale: string;
  if (explicit) {
    rationale = isAmbiguous
      ? `Se respeta la categoría editorial indicada explícitamente ("${chosen.name}"), aunque se detecta afinidad relevante con categorías alternativas por intención/enfoque.`
      : `Categoría editorial indicada explícitamente y coherente con el enfoque propuesto ("${chosen.name}").`;
  } else if (top.score === 0) {
    rationale = `No se detectaron señales suficientes para asignar categoría con certeza; se propone provisionalmente "${chosen.name}" pendiente de revisión editorial.`;
  } else if (isAmbiguous) {
    rationale = `La propuesta combina señales de "${top.cat.name}" (${top.score}) y "${second.cat.name}" (${second.score}); la categoría final debe confirmarse según la intención principal.`;
  } else {
    rationale = `Mayor coherencia temática e intencional con "${chosen.name}" (${top.matchedSignals.length > 0 ? top.matchedSignals.join(', ') : chosen.editorialFocus}).`;
  }

  return {
    providedCategoryInput: input.editorialCategory?.trim() || null,
    recommendedCategoryId: chosen.id,
    recommendedCategorySlug: chosen.slug,
    recommendedCategoryName: chosen.name,
    recommendedCategoryPath: chosen.path,
    publishedArticleCount: count,
    isEmptyCategory: count === 0,
    isExplicitlyProvidedValid: Boolean(explicit),
    isAmbiguous,
    alternativeCategories: alternatives,
    rationale,
  };
}

/**
 * Detecta si un texto de anclaje parece artificial o sobreoptimizado para una palabra clave.
 */
function isArtificialKeywordAnchor(anchorText: string, primaryKeyword?: string | null): boolean {
  const cleaned = (anchorText || '').trim();
  if (!cleaned) return false;

  // Demasiado largo para ser un anchor contextual natural
  if (cleaned.split(/\s+/).length > 14) return true;

  // Separadores artificiales típicos de relleno de keywords
  if (/[|•·]{2,}|,\s*[^,]+,\s*[^,]+,/.test(cleaned)) return true;

  const normAnchor = normalizeText(cleaned);
  const words = normAnchor.split(' ').filter(Boolean);

  // Repetición consecutiva o excesiva de términos clave
  const wordFreq = new Map<string, number>();
  for (const w of words) {
    if (SPANISH_STOPWORDS.has(w) || w.length < 4) continue;
    wordFreq.set(w, (wordFreq.get(w) || 0) + 1);
  }
  for (const count of wordFreq.values()) {
    if (count >= 3) return true;
  }

  // Exact-match keyword stuffing (keyword principal repetida >= 2 veces en el mismo anchor)
  if (primaryKeyword && primaryKeyword.trim()) {
    const normKw = normalizeText(primaryKeyword);
    if (normKw.length >= 6) {
      const occurrences = normAnchor.split(normKw).length - 1;
      if (occurrences >= 2) return true;
    }
  }

  return false;
}

function getArticleMetadataMap() {
  const map = new Map<string, (typeof BLOG_ARTICLE_INDEX)[number]>();
  for (const article of BLOG_ARTICLE_INDEX) {
    map.set(article.id, article);
  }
  return map;
}

function buildNodeRichText(
  node: InternalPageNode,
  articleMap: ReturnType<typeof getArticleMetadataMap>
): { titleText: string; keywordText: string; fullText: string; intent: EditorialSearchIntent } {
  const art = articleMap.get(node.id);
  const titleText = node.title;
  const keywordText = [
    ...node.keywords,
    ...(node.primaryTopic ? [node.primaryTopic] : []),
    ...node.secondaryTopics,
  ].join(' ');
  const fullText = [
    node.title,
    art?.subtitle ?? '',
    art?.excerpt ?? '',
    art?.seo?.description ?? '',
    keywordText,
  ].join(' ');

  return {
    titleText,
    keywordText,
    fullText,
    intent: inferSearchIntentFromText(`${node.title} ${art?.subtitle ?? ''} ${art?.excerpt ?? ''}`),
  };
}

function evaluateOverlap(
  input: EditorialPreflightInput,
  proposalTitle: string,
  proposalTopic: string,
  proposalPrimaryKw: string,
  proposalSecondaryKws: string[],
  proposalIntent: EditorialSearchIntent,
  inventory: SiteInventoryResult,
  articleMap: ReturnType<typeof getArticleMetadataMap>
): EditorialPreflightReport['overlapAnalysis'] {
  const proposalTitleStems = toStemSet(proposalTitle);
  const proposalKwStems = toStemSet(`${proposalPrimaryKw} ${proposalSecondaryKws.join(' ')}`);
  const proposalPrimaryKwStems = toStemSet(proposalPrimaryKw);
  const proposalFullStems = toStemSet(
    `${proposalTitle} ${proposalTopic} ${proposalPrimaryKw} ${proposalSecondaryKws.join(' ')} ${input.articleObjective ?? ''}`
  );
  const proposalFullRaw = `${proposalTitle} ${proposalTopic} ${proposalPrimaryKw} ${proposalSecondaryKws.join(' ')}`;

  const matches: EditorialOverlapMatch[] = [];
  const excludedUnpublishedMatches: EditorialPreflightReport['overlapAnalysis']['excludedUnpublishedMatches'] = [];

  for (const node of inventory.nodes) {
    if (node.type !== 'blog_article') continue;

    const rich = buildNodeRichText(node, articleMap);
    const nodeTitleStems = toStemSet(rich.titleText);
    const nodeKwStems = toStemSet(rich.keywordText);
    const nodeFullStems = toStemSet(rich.fullText);

    const titleSim = Number(
      Math.max(
        jaccardSimilarity(proposalTitleStems, nodeTitleStems),
        overlapCoefficient(proposalTitleStems, nodeTitleStems) * 0.85
      ).toFixed(3)
    );
    const kwSim =
      proposalKwStems.size > 0
        ? Number(
            Math.max(
              jaccardSimilarity(proposalKwStems, nodeKwStems),
              overlapCoefficient(proposalPrimaryKwStems, nodeFullStems) * 0.9
            ).toFixed(3)
          )
        : 0;
    const topicSim = Number(
      Math.max(
        jaccardSimilarity(proposalFullStems, nodeFullStems),
        overlapCoefficient(proposalFullStems, nodeFullStems) * 0.65
      ).toFixed(3)
    );

    const combinedScore = Number((titleSim * 0.42 + kwSim * 0.34 + topicSim * 0.24).toFixed(3));
    const sharedTerms = getSharedDisplayTerms(proposalFullRaw, rich.fullText).slice(0, 8);

    // Excluir borradores y archivados de la competencia real publicada y de recomendaciones
    if (node.status !== 'published') {
      if (combinedScore >= 0.22 || sharedTerms.length >= 2) {
        excludedUnpublishedMatches.push({
          nodeId: node.id,
          path: node.path,
          title: node.title,
          status: node.status,
          reason: `Excluido del análisis competitivo publicado y de propuestas de enlazado por encontrarse en estado "${node.status}".`,
        });
      }
      continue;
    }

    const sameIntentDetected =
      proposalIntent !== 'unspecified' &&
      rich.intent !== 'unspecified' &&
      proposalIntent === rich.intent;

    // Evaluar si la intención es claramente distinta aunque compartan tema general
    const primaryKwTitleMatch =
      proposalPrimaryKwStems.size > 0
        ? overlapCoefficient(proposalPrimaryKwStems, nodeTitleStems)
        : 0;

    let assessment: EditorialOverlapAssessment = 'new_editorial_opportunity';
    let explanation = 'Baja superposición con el artículo publicado; aborda un espacio distinto.';

    if (
      sameIntentDetected &&
      (titleSim >= 0.72 || (combinedScore >= 0.72 && kwSim >= 0.55))
    ) {
      assessment = 'possible_duplication';
      explanation = `Alta similitud en título (${titleSim}), palabras clave (${kwSim}) e intención equivalente ("${proposalIntent}"). Conviene valorar si procede ampliar "${node.title}" en lugar de crear una nueva URL.`;
    } else if (
      sameIntentDetected &&
      (combinedScore >= 0.38 || (primaryKwTitleMatch >= 0.65 && titleSim >= 0.38))
    ) {
      assessment = 'possible_cannibalization';
      explanation = `Solapamiento preventivo relevante (combinado ${combinedScore}) con intención coincidente ("${proposalIntent}"). Podría competir por la misma consulta editorial; requiere diferenciación clara (evaluación preventiva sin datos de Search Console).`;
    } else if (
      !sameIntentDetected &&
      (titleSim >= 0.3 || kwSim >= 0.38 || combinedScore >= 0.26)
    ) {
      assessment =
        normalizeText(input.articleObjective || '').includes('ampliar') ||
        normalizeText(input.articleObjective || '').includes('profundiz')
          ? 'expansion_of_existing'
          : 'thematic_complementarity';
      explanation = `Comparte temática (${sharedTerms.slice(0, 4).join(', ') || 'área editorial'}), pero responde a una intención distinta (propuesta: "${proposalIntent}" vs existente: "${rich.intent}"). Válido como pieza complementaria.`;
    } else if (combinedScore >= 0.24 || (titleSim >= 0.28 && !sameIntentDetected)) {
      assessment = 'expansion_of_existing';
      explanation = `Abarca un subtema próximo a "${node.title}" (combinado ${combinedScore}). Podría desarrollarse como ampliación temática o artículo de apoyo enlazado.`;
    }

    if (assessment !== 'new_editorial_opportunity' || combinedScore >= 0.14) {
      matches.push({
        nodeId: node.id,
        path: node.path,
        title: node.title,
        type: node.type,
        status: node.status,
        editorialCategory: node.editorialCategories[0] ?? null,
        titleSimilarity: titleSim,
        keywordOverlapScore: kwSim,
        topicOverlapScore: topicSim,
        combinedScore,
        sameIntentDetected,
        inferredExistingIntent: rich.intent,
        assessment,
        sharedTerms,
        explanation,
        searchConsoleConfirmed: false,
      });
    }
  }

  matches.sort((a, b) => b.combinedScore - a.combinedScore || a.path.localeCompare(b.path));
  excludedUnpublishedMatches.sort((a, b) => a.path.localeCompare(b.path));

  // Determinar evaluación global preventiva
  let overallAssessment: EditorialOverlapAssessment = 'new_editorial_opportunity';
  if (matches.some((m) => m.assessment === 'possible_duplication')) {
    overallAssessment = 'possible_duplication';
  } else if (matches.some((m) => m.assessment === 'possible_cannibalization')) {
    overallAssessment = 'possible_cannibalization';
  } else if (matches.some((m) => m.assessment === 'thematic_complementarity')) {
    overallAssessment = 'thematic_complementarity';
  } else if (matches.some((m) => m.assessment === 'expansion_of_existing')) {
    overallAssessment = 'expansion_of_existing';
  }

  return {
    overallAssessment,
    basedOnSearchConsole: false,
    disclaimer:
      'Evaluación preventiva basada únicamente en el inventario local (títulos, descripciones, etiquetas e intención estimada). No confirma ni descarta canibalización real en Google por ausencia de datos de Search Console.',
    highestSimilarityScore: matches[0]?.combinedScore ?? 0,
    matches,
    excludedUnpublishedMatches,
  };
}

function classifyEditorialRole(
  input: EditorialPreflightInput,
  contentType: EditorialContentType,
  categoryEval: EditorialCategoryEvaluation,
  overlap: EditorialPreflightReport['overlapAnalysis'],
  inventory: SiteInventoryResult
): EditorialRoleClassification {
  const titleAndObj = normalizeText(`${input.provisionalTitle ?? ''} ${input.articleObjective ?? ''}`);
  const broadSignals = /\b(guia completa|guia definitiva|marco|vision general|principios|mapa|fundamentos|todo sobre|desde cero|pilar|arquitectura)\b/.test(titleAndObj);
  const narrowSignals = /\b(checklist|lista|errores|preguntas|ejemplo|comparativa|vs|plantilla|como evitar|como medir|caso|metrica|paso concreto|duda)\b/.test(titleAndObj);

  const publishedCategoryPillars = inventory.nodes
    .filter(
      (n) =>
        n.type === 'blog_article' &&
        n.status === 'published' &&
        n.editorialCategories[0] === categoryEval.recommendedCategorySlug
    )
    .map((n) => ({
      nodeId: n.id,
      path: n.path,
      title: n.title,
      reason: `Artículo publicado existente en "${categoryEval.recommendedCategoryName}" susceptible de actuar como referencia troncal.`,
    }));

  const relatedMatches = overlap.matches.filter(
    (m) =>
      m.assessment === 'thematic_complementarity' ||
      m.assessment === 'expansion_of_existing' ||
      m.combinedScore >= 0.2
  );

  let role: EditorialArticleRole = 'supporting';
  let rationale = '';

  if (
    contentType === 'pillar_overview' ||
    ((contentType === 'guide' || broadSignals) &&
      !narrowSignals &&
      (categoryEval.isEmptyCategory || relatedMatches.length === 0 || categoryEval.publishedArticleCount <= 1))
  ) {
    role = 'pillar';
    rationale = categoryEval.isEmptyCategory
      ? `Se clasifica como "pillar" porque abre la categoría "${categoryEval.recommendedCategoryName}" con un enfoque amplio capaz de vertebrar futuros artículos complementarios.`
      : `Se clasifica como "pillar" por su alcance troncal (${contentType === 'pillar_overview' ? 'formato pilar declarado' : 'cobertura amplia'}) y capacidad de conectar subtemas relacionados.`;
  } else if (
    contentType === 'checklist' ||
    contentType === 'faq' ||
    contentType === 'case_study' ||
    (narrowSignals && contentType !== 'guide')
  ) {
    role = 'supporting';
    rationale = `Se clasifica como "supporting" porque responde a una necesidad o consulta delimitada (${contentType !== 'unspecified' ? contentType : 'enfoque específico'}), idónea para reforzar piezas centrales o complementarias.`;
  } else if (relatedMatches.length > 0 || publishedCategoryPillars.length > 0) {
    role = 'complementary';
    rationale = `Se clasifica como "complementary" porque desarrolla una vertiente o intención diferenciada respecto a contenidos publicados existentes (${(relatedMatches[0] ?? publishedCategoryPillars[0])?.title ?? categoryEval.recommendedCategoryName}).`;
  } else {
    role = broadSignals ? 'pillar' : 'supporting';
    rationale =
      role === 'pillar'
        ? 'Enfoque amplio sin solapamientos previos; apto como guía pilar inicial.'
        : 'Enfoque delimitado; se clasifica inicialmente como contenido de apoyo pendiente de definir su artículo pilar de referencia.';
  }

  return {
    role,
    rationale,
    relatedPillarCandidates:
      role === 'pillar'
        ? []
        : [
            ...publishedCategoryPillars,
            ...relatedMatches
              .filter((m) => !publishedCategoryPillars.some((p) => p.nodeId === m.nodeId))
              .slice(0, 2)
              .map((m) => ({
                nodeId: m.nodeId,
                path: m.path,
                title: m.title,
                reason: `Afinidad temática detectada (${m.combinedScore}) con posible relación jerárquica.`,
              })),
          ].slice(0, 3),
  };
}

function scoreNodeRelevance(
  proposalStems: Set<string>,
  proposalRawText: string,
  node: InternalPageNode,
  articleMap: ReturnType<typeof getArticleMetadataMap>,
  preferredCategorySlug: string
): { score: number; sharedTerms: string[] } {
  const rich = buildNodeRichText(node, articleMap);
  const nodeStems = toStemSet(rich.fullText);
  const jac = jaccardSimilarity(proposalStems, nodeStems);
  const ov = overlapCoefficient(proposalStems, nodeStems);
  let score = jac * 0.6 + ov * 0.35;

  // Bonificación moderada y verificable cuando etiquetas reales del nodo aparecen en la propuesta
  const normProp = normalizeText(proposalRawText);
  let matchedTags = 0;
  for (const kw of node.keywords) {
    const normKw = normalizeText(kw);
    if (normKw.length >= 4 && normProp.includes(normKw)) {
      matchedTags += 1;
    }
  }
  if (matchedTags > 0) {
    score += Math.min(0.14, matchedTags * 0.06);
  }

  if (node.type === 'blog_article' && node.editorialCategories[0] === preferredCategorySlug) {
    score += 0.1;
  }
  if (node.type === 'systems' && proposalStems.has(stemSpanishToken('sistema'))) {
    score += 0.08;
  }

  const sharedTerms = getSharedDisplayTerms(proposalRawText, rich.fullText).slice(0, 5);

  return {
    score: Number(Math.min(1, score).toFixed(3)),
    sharedTerms,
  };
}

function isCommercialThematicallyJustified(
  proposalFullText: string,
  node: InternalPageNode,
  relevanceScore: number
): boolean {
  if (relevanceScore >= 0.22) return true;
  const pNorm = normalizeText(proposalFullText);
  const nNorm = normalizeText(`${node.title} ${node.primaryTopic ?? ''} ${node.keywords.join(' ')}`);
  const strongCommercialTerms = [
    'ebook', 'plr', 'clickbank', 'cpa', 'smartlink', 'afiliado', 'afiliacion',
    'email marketing', 'inbound', 'chatgpt', 'trafico web', 'blog optimizado',
    'solopreneur', 'abundancia', 'no ficcion', 'vendedor', 'sistemas digitales',
  ];
  return strongCommercialTerms.some((term) => pNorm.includes(term) && nNorm.includes(term));
}

function buildNaturalAnchor(node: InternalPageNode, role: 'contextual' | 'related' | 'commercial'): string {
  if (node.type === 'blog_article') {
    const shortTitle = node.title.split(':')[0].trim();
    return role === 'related' ? node.title : shortTitle;
  }
  if (node.type === 'systems') return 'Sistemas Digitales de FG Perspectiva';
  if (node.type === 'library') return 'Biblioteca de FG Perspectiva';
  if (node.type === 'commercial_hub') return `Ruta ${node.title}`;
  return node.title;
}

/**
 * Motor determinista de la Etapa 3E — Editorial Preflight.
 * Evalúa una propuesta editorial antes de redactar, consultando 3A, 3B, 3C
 * y opcionalmente el resultado de 3D. Nunca modifica archivos ni auto-aprueba.
 */
export function runEditorialPreflight(
  input: EditorialPreflightInput,
  context: EditorialPreflightContext = {}
): EditorialPreflightReport {
  const inventory = context.inventory ?? buildSiteInventory();
  const registry = context.registry ?? buildLinkRegistry(inventory);
  const audit3D = context.audit3D;
  const articleMap = getArticleMetadataMap();

  const normalizedTitle = input.provisionalTitle?.trim() || null;
  const topicDescription = input.topicDescription?.trim() || null;
  const primaryKeyword = input.primaryKeyword?.trim() || null;
  const secondaryKeywords = (input.secondaryKeywords ?? [])
    .map((k) => k.trim())
    .filter(Boolean);
  const articleObjective = input.articleObjective?.trim() || null;
  const proposedContentType = normalizeContentType(input.proposedContentType);

  // 1. Evaluar completitud de la entrada
  const missingFields: EditorialPreflightMissingField[] = [];
  if (!normalizedTitle) {
    missingFields.push({
      field: 'provisionalTitle',
      label: 'Título provisional',
      requiredForReliableAssessment: true,
      reason: 'Necesario para evaluar similitud de títulos y posible duplicidad.',
    });
  }
  if (!topicDescription) {
    missingFields.push({
      field: 'topicDescription',
      label: 'Tema o descripción del contenido',
      requiredForReliableAssessment: true,
      reason: 'Necesario para estimar el alcance temático real más allá del titular.',
    });
  }
  if (!primaryKeyword) {
    missingFields.push({
      field: 'primaryKeyword',
      label: 'Palabra clave principal',
      requiredForReliableAssessment: true,
      reason: 'Necesario para detectar riesgo preventivo de canibalización.',
    });
  }
  if (!input.searchIntent?.trim()) {
    missingFields.push({
      field: 'searchIntent',
      label: 'Intención de búsqueda',
      requiredForReliableAssessment: true,
      reason: 'Imprescindible para diferenciar duplicidad de complementariedad temática.',
    });
  }
  if (!articleObjective) {
    missingFields.push({
      field: 'articleObjective',
      label: 'Objetivo del artículo',
      requiredForReliableAssessment: true,
      reason: 'Define el propósito editorial y ayuda a asignar categoría y rol.',
    });
  }
  if (!input.editorialCategory?.trim()) {
    missingFields.push({
      field: 'editorialCategory',
      label: 'Categoría editorial',
      requiredForReliableAssessment: false,
      reason: 'Recomendable; se ha inferido una categoría provisional a partir del contenido.',
    });
  }
  if (proposedContentType === 'unspecified') {
    missingFields.push({
      field: 'proposedContentType',
      label: 'Tipo de contenido propuesto',
      requiredForReliableAssessment: false,
      reason: 'Ayuda a precisar si la pieza debe funcionar como pilar, complementario o apoyo.',
    });
  }

  const totalWeightedFields = 7;
  const completenessScore = Math.round(
    ((totalWeightedFields - missingFields.length) / totalWeightedFields) * 100
  );

  // 2. Evaluación de intención de búsqueda
  const proposalText = [
    normalizedTitle ?? '',
    topicDescription ?? '',
    primaryKeyword ?? '',
    secondaryKeywords.join(' '),
    articleObjective ?? '',
  ].join(' ');
  const proposalStems = toStemSet(proposalText);

  const declaredIntent = normalizeSearchIntent(input.searchIntent);
  const inferredIntent = inferSearchIntentFromText(proposalText);
  const normalizedIntent = declaredIntent !== 'unspecified' ? declaredIntent : inferredIntent;
  const isConsistentWithProposal =
    declaredIntent === 'unspecified' ||
    inferredIntent === 'unspecified' ||
    declaredIntent === inferredIntent ||
    (declaredIntent === 'informational' && inferredIntent === 'procedural') ||
    (declaredIntent === 'procedural' && inferredIntent === 'informational');

  const intentNotes =
    declaredIntent === 'unspecified'
      ? `No se declaró intención de búsqueda explícita; se infiere "${inferredIntent}" de forma orientativa.`
      : isConsistentWithProposal
        ? `Intención declarada ("${declaredIntent}") coherente con la redacción de la propuesta.`
        : `La intención declarada ("${declaredIntent}") difiere de la inferida en el texto ("${inferredIntent}"); conviene revisar el enfoque del titular u objetivo.`;

  // 3. Evaluación de categoría editorial (independiente de rutas comerciales)
  const categoryEvaluation = evaluateCategory(input, proposalText, normalizedIntent, inventory);

  // 4. Análisis preventivo de duplicidad y canibalización
  const overlapAnalysis = evaluateOverlap(
    input,
    normalizedTitle ?? '',
    topicDescription ?? '',
    primaryKeyword ?? '',
    secondaryKeywords,
    normalizedIntent,
    inventory,
    articleMap
  );

  // 5. Clasificación de rol editorial (pilar / complementario / apoyo)
  const roleClassification = classifyEditorialRole(
    input,
    proposedContentType,
    categoryEvaluation,
    overlapAnalysis,
    inventory
  );

  // 6. Contenidos existentes relacionados (solo publicados y elegibles editorialmente)
  const scoredPublished = inventory.nodes
    .filter((n) => n.status === 'published' && n.type !== 'legal' && n.type !== 'utility' && n.type !== 'home')
    .map((node) => {
      const { score, sharedTerms } = scoreNodeRelevance(
        proposalStems,
        proposalText,
        node,
        articleMap,
        categoryEvaluation.recommendedCategorySlug
      );
      return { node, score, sharedTerms };
    })
    .filter((item) => item.score >= 0.14 || isCommercialThematicallyJustified(proposalText, item.node, item.score))
    .sort((a, b) => b.score - a.score || a.node.path.localeCompare(b.node.path));

  const relatedExistingContent = scoredPublished.slice(0, 8).map((item) => ({
    nodeId: item.node.id,
    path: item.node.path,
    title: item.node.title,
    type: item.node.type,
    editorialCategory: item.node.editorialCategories[0] ?? null,
    commercialCategory: item.node.commercialCategories[0] ?? null,
    relevanceScore: item.score,
    relationNote:
      item.node.type === 'blog_article'
        ? `Artículo editorial publicado${item.sharedTerms.length ? ` (términos: ${item.sharedTerms.join(', ')})` : ''}.`
        : item.node.type === 'book' || item.node.type === 'commercial_hub' || item.node.type === 'systems'
          ? `Activo comercial/estructural independiente del blog${item.sharedTerms.length ? ` (afinidad: ${item.sharedTerms.join(', ')})` : ''}.`
          : `Página de apoyo del sitio.`,
  }));

  // 7. Oportunidades temáticas detectadas
  const opportunities: EditorialOpportunityItem[] = [];
  if (categoryEvaluation.isEmptyCategory) {
    opportunities.push({
      opportunityId: `opp-empty-cat-${categoryEvaluation.recommendedCategorySlug}`,
      category: 'low_coverage_category',
      title: `Activar cobertura editorial en "${categoryEvaluation.recommendedCategoryName}"`,
      description: `La categoría "${categoryEvaluation.recommendedCategoryName}" está publicada sin artículos (noindex, follow). Publicar una pieza sólida justificada temáticamente permitiría inaugurar su archivo editorial.`,
      justification: `Pertinencia con la propuesta actual y ausencia de artículos publicados en esa categoría (actualmente solo sirve para navegación estructural).`,
      relatedNodeIds: [categoryEvaluation.recommendedCategoryId],
      priority: 'high',
    });
  }

  if (overlapAnalysis.overallAssessment === 'new_editorial_opportunity' && normalizedTitle) {
    opportunities.push({
      opportunityId: 'opp-uncovered-topic',
      category: 'uncovered_topic',
      title: `Nuevo espacio temático no cubierto: "${normalizedTitle}"`,
      description: 'No se detectan artículos publicados con alta superposición de título, palabras clave e intención.',
      justification: `Similitud máxima observada: ${overlapAnalysis.highestSimilarityScore}.`,
      relatedNodeIds: [],
      priority: 'medium',
    });
  } else if (overlapAnalysis.overallAssessment === 'thematic_complementarity') {
    opportunities.push({
      opportunityId: 'opp-underdeveloped-subtopic',
      category: 'underdeveloped_subtopic',
      title: 'Desarrollo de subtema complementario con intención diferenciada',
      description: 'La propuesta amplia un tema existente abordándolo desde una intención de búsqueda distinta.',
      justification: `Compatible con "${overlapAnalysis.matches[0]?.title ?? 'artículos existentes'}" sin solapar objetivo editorial.`,
      relatedNodeIds: overlapAnalysis.matches.slice(0, 2).map((m) => m.nodeId),
      priority: 'medium',
    });
  } else if (
    overlapAnalysis.overallAssessment === 'possible_duplication' ||
    overlapAnalysis.overallAssessment === 'expansion_of_existing'
  ) {
    const targetMatch = overlapAnalysis.matches[0];
    if (targetMatch) {
      opportunities.push({
        opportunityId: `opp-expand-${targetMatch.nodeId}`,
        category: 'expand_existing',
        title: `Valorar ampliación de "${targetMatch.title}"`,
        description: `Antes de crear una nueva URL, revisar si conviene enriquecer la pieza existente en ${targetMatch.path}.`,
        justification: targetMatch.explanation,
        relatedNodeIds: [targetMatch.nodeId],
        priority: overlapAnalysis.overallAssessment === 'possible_duplication' ? 'high' : 'medium',
      });
    }
  }

  if (roleClassification.role === 'pillar') {
    opportunities.push({
      opportunityId: 'opp-pillar-candidate',
      category: 'pillar_candidate',
      title: 'Candidato a artículo pilar de referencia',
      description: `Puede articular futuros artículos de apoyo y complementarios dentro de "${categoryEvaluation.recommendedCategoryName}".`,
      justification: roleClassification.rationale,
      relatedNodeIds: [categoryEvaluation.recommendedCategoryId],
      priority: 'high',
    });
  }

  // Oportunidad de puente editorial -> comercial (solo si existe afinidad real)
  const relevantCommercial = scoredPublished.filter(
    (item) =>
      (item.node.type === 'book' || item.node.type === 'commercial_hub' || item.node.type === 'systems') &&
      isEligibleEditorialTarget(item.node) &&
      isCommercialThematicallyJustified(proposalText, item.node, item.score)
  );
  if (relevantCommercial.length > 0) {
    const topCom = relevantCommercial[0];
    opportunities.push({
      opportunityId: `opp-bridge-${topCom.node.id}`,
      category: 'editorial_to_commercial_bridge',
      title: `Posible puente editorial hacia "${topCom.node.title}"`,
      description: `Existe relación temática verificable con el activo comercial ${topCom.node.path}.`,
      justification: `En la auditoría 3D actual existen 0 enlaces commercial_bridge en <main>; este puente solo debe incluirse si aporta valor real al lector.`,
      relatedNodeIds: [topCom.node.id],
      priority: 'low',
    });
  }

  // 8. Propuesta de enlaces salientes (máximo 4 destinos editoriales únicos, respetando 3C)
  const maxBudget = INTERNAL_LINKING_POLICY.maxEditorialDestinationsPerArticle;
  const suggestions: PreflightOutboundLinkSuggestion[] = [];
  const rejectedCandidates: PreflightRejectedCandidate[] = [];
  const usedTargetIds = new Set<string>();

  const syntheticSourceNode: InternalPageNode = {
    id: '__preflight_new_article__',
    path: '/blog/articulo/__propuesta-preflight__/',
    canonicalUrl: null,
    title: normalizedTitle ?? 'Propuesta editorial',
    type: 'blog_article',
    section: 'Blog editorial',
    status: 'draft',
    indexable: false,
    robotsContent: 'noindex, nofollow',
    inSitemap: false,
    allowsStructuralLinks: false,
    allowsEditorialRecommendation: false,
    editorialCategories: [categoryEvaluation.recommendedCategorySlug],
    commercialCategories: [],
    primaryTopic: primaryKeyword ?? normalizedTitle,
    secondaryTopics: secondaryKeywords,
    keywords: [primaryKeyword ?? '', ...secondaryKeywords].filter(Boolean),
    architecturalPriority: roleClassification.role === 'pillar' ? 'pillar' : 'supporting',
    parentId: categoryEvaluation.recommendedCategoryId,
    relatedTopicIds: [],
    sourceFile: 'internal-links/editorialPreflight.ts',
    lastAuditDate: inventory.generatedAt,
  };

  const tryAcceptCandidate = (
    node: InternalPageNode | null,
    rawInput: string,
    relationType: InternalLinkRelationType,
    placement: InternalLinkPlacement,
    anchorText: string,
    justification: string,
    requireCommercialJustification: boolean
  ) => {
    if (!node) {
      rejectedCandidates.push({
        targetInput: rawInput,
        anchorText,
        reason: 'missing_in_inventory',
        explanation: `La ruta "${rawInput}" no existe en el inventario 3A.`,
      });
      return;
    }

    if (node.status === 'draft' || node.status === 'in_review') {
      rejectedCandidates.push({
        targetInput: node.path,
        anchorText,
        reason: 'draft_excluded',
        explanation: `Destino en estado "${node.status}"; excluido de enlaces activos.`,
      });
      return;
    }

    if (node.status === 'archived') {
      rejectedCandidates.push({
        targetInput: node.path,
        anchorText,
        reason: 'archived_excluded',
        explanation: `Destino archivado; no puede recomendarse como enlace editorial.`,
      });
      return;
    }

    if (!isEligibleEditorialTarget(node)) {
      rejectedCandidates.push({
        targetInput: node.path,
        anchorText,
        reason: 'ineligible_editorial_target',
        explanation: `Destino "${node.path}" no es elegible editorialmente según 3A/3C (status=${node.status}, allowsEditorialRecommendation=${node.allowsEditorialRecommendation}).`,
      });
      return;
    }

    if (usedTargetIds.has(node.id)) {
      rejectedCandidates.push({
        targetInput: node.path,
        anchorText,
        reason: 'duplicate_target',
        explanation: `Destino "${node.path}" repetido; no se permiten enlaces duplicados hacia la misma URL.`,
      });
      return;
    }

    if (isGenericOrEmptyAnchor(anchorText) !== null) {
      rejectedCandidates.push({
        targetInput: node.path,
        anchorText,
        reason: 'generic_or_empty_anchor',
        explanation: `El anchor "${anchorText}" está vacío o es demasiado genérico.`,
      });
      return;
    }

    if (isArtificialKeywordAnchor(anchorText, primaryKeyword)) {
      rejectedCandidates.push({
        targetInput: node.path,
        anchorText,
        reason: 'artificial_keyword_anchor',
        explanation: `El anchor "${anchorText}" parece artificial o sobreoptimizado para palabras clave.`,
      });
      return;
    }

    const compatError = checkRelationCompatibility(syntheticSourceNode, node, { relationType });
    if (compatError) {
      rejectedCandidates.push({
        targetInput: node.path,
        anchorText,
        reason: 'no_thematic_justification',
        explanation: compatError,
      });
      return;
    }

    if (requireCommercialJustification) {
      const rel = scoreNodeRelevance(
        proposalStems,
        proposalText,
        node,
        articleMap,
        categoryEvaluation.recommendedCategorySlug
      );
      if (!isCommercialThematicallyJustified(proposalText, node, rel.score)) {
        rejectedCandidates.push({
          targetInput: node.path,
          anchorText,
          reason: 'no_thematic_justification',
          explanation: `No hay afinidad temática suficiente para enlazar editorialmente hacia "${node.path}".`,
        });
        return;
      }
    }

    const consumesBudget = isEditorialBudgetConsuming({ relationType });
    if (consumesBudget && usedTargetIds.size >= maxBudget) {
      rejectedCandidates.push({
        targetInput: node.path,
        anchorText,
        reason: 'budget_exceeded',
        explanation: `Supera el tope de ${maxBudget} destinos editoriales únicos por artículo (3C).`,
      });
      return;
    }

    usedTargetIds.add(node.id);
    suggestions.push({
      nodeId: node.id,
      path: node.path,
      title: node.title,
      pageType: node.type,
      relationType,
      placement,
      suggestedAnchorText: anchorText,
      consumesEditorialBudget: consumesBudget,
      editorialJustification: justification,
      validationPassed: true,
    });
  };

  // 8a. Validar primero candidatos manuales explícitos (si el usuario los aporta)
  for (const cand of input.candidateOutboundAnchors ?? []) {
    const normPath = normalizeInventoryPath(cand.targetPath);
    const node = inventory.byPath[normPath] ?? null;
    const isCommercial = Boolean(
      node && (node.type === 'book' || node.type === 'commercial_hub' || node.type === 'systems')
    );
    tryAcceptCandidate(
      node,
      cand.targetPath,
      isCommercial ? 'commercial_bridge' : 'editorial_contextual',
      isCommercial ? 'body' : 'body',
      cand.anchorText,
      'Candidato manual evaluado mediante reglas 3C y afinidad temática.',
      isCommercial
    );
  }

  for (const rawPath of input.candidateOutboundPaths ?? []) {
    const normPath = normalizeInventoryPath(rawPath);
    const node = inventory.byPath[normPath] ?? null;
    if (node && usedTargetIds.has(node.id)) {
      rejectedCandidates.push({
        targetInput: rawPath,
        reason: 'duplicate_target',
        explanation: `Destino "${node.path}" ya incluido en las recomendaciones.`,
      });
      continue;
    }
    const isCommercial = Boolean(
      node && (node.type === 'book' || node.type === 'commercial_hub' || node.type === 'systems')
    );
    tryAcceptCandidate(
      node,
      rawPath,
      isCommercial ? 'commercial_bridge' : 'editorial_contextual',
      isCommercial ? 'body' : 'body',
      node ? buildNaturalAnchor(node, isCommercial ? 'commercial' : 'contextual') : '',
      'Ruta candidata verificada contra el inventario 3A y las reglas 3C.',
      isCommercial
    );
  }

  // 8b. Completar automáticamente SOLO con destinos realmente pertinentes (nunca rellenar artificialmente hasta 4)
  if (usedTargetIds.size < maxBudget && proposalStems.size > 0) {
    // Prioridad 1: artículos publicados afines
    const candidateArticles = scoredPublished.filter(
      (item) =>
        item.node.type === 'blog_article' &&
        isEligibleEditorialTarget(item.node) &&
        !usedTargetIds.has(item.node.id) &&
        item.score >= 0.16
    );

    for (let i = 0; i < candidateArticles.length && usedTargetIds.size < maxBudget; i += 1) {
      const item = candidateArticles[i];
      const useRelated = i >= 1 && roleClassification.role !== 'supporting';
      tryAcceptCandidate(
        item.node,
        item.node.path,
        useRelated ? 'editorial_related' : 'editorial_contextual',
        useRelated ? 'related_block' : 'body',
        buildNaturalAnchor(item.node, useRelated ? 'related' : 'contextual'),
        `Afinidad editorial verificada (${item.score}) con "${item.node.title}"${item.sharedTerms.length ? ` en torno a: ${item.sharedTerms.join(', ')}` : ''}.`,
        false
      );
    }

    // Prioridad 2: puente comercial/sistemas solo si tiene justificación temática real
    if (usedTargetIds.size < maxBudget) {
      const candidateCommercial = relevantCommercial.filter(
        (item) => !usedTargetIds.has(item.node.id)
      );
      for (const item of candidateCommercial.slice(0, 1)) {
        if (usedTargetIds.size >= maxBudget) break;
        tryAcceptCandidate(
          item.node,
          item.node.path,
          'commercial_bridge',
          'body',
          buildNaturalAnchor(item.node, 'commercial'),
          `Conexión temática justificada con recurso existente de FG Perspectiva (${item.node.path}, afinidad ${item.score}).`,
          true
        );
      }
    }
  }

  // 9. Propuesta de enlaces entrantes potenciales (solo propuestas, nunca modifica origen)
  const inboundLinks: PreflightInboundLinkSuggestion[] = [];
  if (normalizedTitle && proposalStems.size > 0) {
    const budgetMap = audit3D?.rulesEngineOnDetected.articleBudgets;
    const candidateInboundSources = scoredPublished.filter(
      (item) =>
        (item.node.type === 'blog_article' || item.node.type === 'systems') &&
        item.node.status === 'published' &&
        item.score >= 0.16
    );

    for (const item of candidateInboundSources.slice(0, 5)) {
      const srcBudget =
        item.node.type === 'blog_article'
          ? (budgetMap?.[item.node.id] ?? evaluateArticleEditorialBudget(item.node.id, registry.edges))
          : null;
      const hasBudget = srcBudget ? srcBudget.remainingBudget > 0 : true;
      const isComBridge = item.node.type === 'systems';

      inboundLinks.push({
        sourceNodeId: item.node.id,
        sourcePath: item.node.path,
        sourceTitle: item.node.title,
        sourcePageType: item.node.type,
        connectionKind: isComBridge
          ? 'editorial_commercial_bridge'
          : overlapAnalysis.matches.some((m) => m.nodeId === item.node.id && m.assessment === 'thematic_complementarity')
            ? 'complementary_article'
            : 'thematic_relation',
        suggestedAnchorText: normalizedTitle.split(':')[0].trim(),
        approximatePlacement: isComBridge ? 'body' : srcBudget && srcBudget.remainingBudget >= 2 ? 'body' : 'related_block',
        reason: isComBridge
          ? `Conectar la página comercial/estructural "${item.node.title}" con el nuevo contenido editorial afín (${item.score}).`
          : `Permite enlazar desde "${item.node.title}" hacia el nuevo artículo (afinidad ${item.score})${srcBudget ? `; presupuesto editorial disponible: ${srcBudget.remainingBudget}/${srcBudget.maxAllowed}` : ''}.`,
        priority: item.score >= 0.3 && hasBudget ? 'high' : hasBudget ? 'medium' : 'low',
        status: 'proposed',
      });
    }
  }

  // 10. Advertencias y pendientes
  const warnings: string[] = [];
  const pendingItems: string[] = [];

  if (overlapAnalysis.overallAssessment === 'possible_duplication') {
    warnings.push(
      `Posible duplicidad preventiva detectada frente a "${overlapAnalysis.matches[0]?.title}". Revisar si procede ampliar el artículo existente.`
    );
  } else if (overlapAnalysis.overallAssessment === 'possible_cannibalization') {
    warnings.push(
      `Posible canibalización preventiva detectada frente a "${overlapAnalysis.matches[0]?.title}" (no confirmada con Search Console). Diferenciar enfoque o intención.`
    );
  }

  if (!isConsistentWithProposal) {
    warnings.push(intentNotes);
  }

  if (categoryEvaluation.isAmbiguous) {
    warnings.push(
      `Asignación de categoría editorial ambigua: confirmar entre "${categoryEvaluation.recommendedCategoryName}" y "${categoryEvaluation.alternativeCategories[0]?.categoryName ?? 'alternativa'}".`
    );
  }

  if (rejectedCandidates.length > 0) {
    warnings.push(
      `Se rechazaron ${rejectedCandidates.length} candidato(s) de enlace saliente por reglas 3C, elegibilidad, duplicación o artificialidad del anchor.`
    );
  }

  if (overlapAnalysis.excludedUnpublishedMatches.length > 0) {
    pendingItems.push(
      `${overlapAnalysis.excludedUnpublishedMatches.length} borrador(es) piloto con coincidencia temática fueron excluidos de competencia y enlazado por no estar publicados.`
    );
  }

  if (categoryEvaluation.isEmptyCategory) {
    pendingItems.push(
      `La categoría "${categoryEvaluation.recommendedCategoryName}" actualmente está vacía (noindex, follow) hasta que se publique su primer artículo.`
    );
  }

  if (audit3D) {
    const absAuthorCount = audit3D.summary.absoluteInternalLinksCount;
    if (absAuthorCount > 0) {
      pendingItems.push(
        `Referencia de auditoría 3D: persisten ${absAuthorCount} firmas de autoría con URL absoluta en artículos ya publicados (pendientes de normalizar en etapa posterior).`
      );
    }
  }

  pendingItems.push(
    'Los enlaces inline en párrafos (editorial_contextual) requerirán la implementación de la Etapa 3F antes de incorporarse al cuerpo de artículos.'
  );
  pendingItems.push(
    'Las propuestas de enlaces entrantes no modifican artículos existentes; requieren revisión y autorización editorial posterior.'
  );

  // 11. Decisión final determinista (NUNCA aprueba automáticamente)
  const requiredMissingCount = missingFields.filter((f) => f.requiredForReliableAssessment).length;
  let decision: EditorialPreflightDecision;
  let decisionSummary: string;

  if ((!normalizedTitle && !topicDescription) || requiredMissingCount >= 3 || completenessScore < 50) {
    decision = 'insufficient_information';
    decisionSummary =
      'Faltan datos esenciales (título, descripción, palabra clave, intención u objetivo) para emitir una evaluación editorial fiable.';
  } else if (
    overlapAnalysis.overallAssessment === 'possible_duplication' ||
    overlapAnalysis.overallAssessment === 'possible_cannibalization'
  ) {
    decision = 'possible_overlap';
    decisionSummary =
      overlapAnalysis.overallAssessment === 'possible_duplication'
        ? 'Se detecta un riesgo preventivo de duplicidad con un artículo publicado; revisar si conviene ampliar el existente o reorientar la propuesta.'
        : 'Se detecta posible canibalización preventiva con intención similar; diferenciar enfoque y palabra clave antes de aprobar.';
  } else if (
    requiredMissingCount > 0 ||
    !isConsistentWithProposal ||
    categoryEvaluation.isAmbiguous ||
    rejectedCandidates.some(
      (r) =>
        r.reason === 'artificial_keyword_anchor' ||
        r.reason === 'generic_or_empty_anchor' ||
        r.reason === 'budget_exceeded'
    )
  ) {
    decision = 'needs_revision';
    decisionSummary =
      'La propuesta es viable a nivel temático, pero requiere completar datos, confirmar categoría/intención o ajustar los enlaces candidatos antes de aprobación editorial.';
  } else {
    decision = 'ready_for_editorial_approval';
    decisionSummary =
      'Propuesta suficientemente evaluada, sin riesgo preventivo alto de duplicidad/canibalización y con plan de enlazado dentro del presupuesto de 3C. Pendiente de aprobación editorial humana.';
  }

  return {
    schemaVersion: '1.0',
    evaluatedUsing: {
      inventoryGeneratedAt: inventory.generatedAt,
      registryGeneratedAt: registry.generatedAt,
      rulesEvaluatedAt: inventory.generatedAt,
      audit3DIncluded: Boolean(audit3D),
    },
    proposal: {
      normalizedTitle,
      topicDescription,
      primaryKeyword,
      secondaryKeywords,
      proposedContentType,
      articleObjective,
      missingFields,
      completenessScore,
    },
    searchIntentEvaluation: {
      declaredInput: input.searchIntent?.trim() || null,
      normalizedIntent,
      inferredFromText: inferredIntent,
      isConsistentWithProposal,
      notes: intentNotes,
    },
    categoryEvaluation,
    roleClassification,
    overlapAnalysis,
    relatedExistingContent,
    opportunities,
    outboundLinks: {
      maxEditorialDestinations: maxBudget,
      editorialDestinationsUsed: suggestions.filter((s) => s.consumesEditorialBudget).length,
      remainingEditorialBudget: Math.max(
        0,
        maxBudget - suggestions.filter((s) => s.consumesEditorialBudget).length
      ),
      suggestions,
      structuralAuthorReferenceNote: `La firma de autoría (${INTERNAL_LINKING_POLICY.authorInternalPath}) es un enlace estructural de tipo "author_reference" y NO consume ninguno de los ${maxBudget} espacios editoriales.`,
      rejectedCandidates,
    },
    inboundLinks,
    warnings,
    pendingItems,
    decision,
    decisionSummary,
    requiresHumanApproval: true,
    autoApproved: false,
  };
}

/**
 * Helper de comprobación rápida para validar si una lista de artículos publicados
 * existe en el inventario (útil para integraciones futuras de Etapa 3G).
 */
export function getPublishedBlogArticlesForPreflight(): Array<{
  id: string;
  path: string;
  title: string;
  categorySlug: string;
}> {
  return BLOG_ARTICLE_INDEX.filter(isArticlePublished).map((a) => ({
    id: a.id,
    path: a.path,
    title: a.title,
    categorySlug: a.categorySlug,
  }));
}
