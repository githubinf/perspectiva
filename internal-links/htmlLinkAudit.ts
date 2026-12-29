import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { BLOG_ARTICLE_INDEX } from '../blog/articles/index.ts';
import { SITE_BASE_URL } from '../sitemap.ts';
import { buildSiteInventory, normalizeInventoryPath } from './siteInventory.ts';
import { buildLinkRegistry } from './linkRegistry.ts';
import { evaluateLinkRules, isGenericOrEmptyAnchor } from './linkRulesEngine.ts';
import type {
  HtmlAuditBookGraphReport,
  HtmlAuditBookPair,
  HtmlAuditDeclaredComparisonItem,
  HtmlAuditDuplicateGroup,
  HtmlAuditExcludedLinksCount,
  HtmlAuditFileCoverage,
  HtmlAuditFoundNotDeclaredPair,
  HtmlAuditIntegritySnapshot,
  HtmlAuditIssue,
  HtmlAuditMatchStatus,
  HtmlAuditSeverity,
  HtmlDetectedLinkRecord,
  HtmlLinkAuditResult,
  HtmlUrlFormat,
  InternalLinkEdge,
  InternalLinkPlacement,
  InternalLinkRelationType,
  InternalPageNode,
  LinkRegistryResult,
  SiteInventoryResult,
} from './types.ts';

interface HtmlRegion {
  scope: 'header' | 'footer' | 'main' | 'outside';
  html: string;
}

interface ParsedAnchor {
  rawHref: string;
  anchorText: string;
  ariaLabel: string;
  ariaCurrent: string;
  imgAlt: string;
  beforeContext: string;
  startIndex: number;
}

export interface RunHtmlLinkAuditOptions {
  /** Raíz del proyecto (por defecto `process.cwd()`). Nunca se guarda ruta absoluta en el resultado. */
  projectRoot?: string;
  /** Directorio relativo de salida SSG respecto a `projectRoot` (por defecto `'dist'`). */
  distDirRelative?: string;
  inventory?: SiteInventoryResult;
  registry?: LinkRegistryResult;
}

const VALID_ORIGIN_VARIANTS = buildOriginVariants(SITE_BASE_URL);

function buildOriginVariants(baseUrl: string): string[] {
  const clean = baseUrl.replace(/\/+$/, '');
  const variants = new Set<string>([clean]);
  if (/^https:\/\//i.test(clean)) {
    variants.add(clean.replace(/^https:\/\//i, 'http://'));
  }
  try {
    const parsed = new URL(clean);
    if (parsed.hostname.startsWith('www.')) {
      variants.add(`${parsed.protocol}//${parsed.hostname.slice(4)}`);
    } else {
      variants.add(`${parsed.protocol}//www.${parsed.hostname}`);
    }
  } catch {
    // Ignore malformed base URL
  }
  return Array.from(variants);
}

function toPosixRelative(rootDir: string, absoluteFile: string): string {
  return path.relative(rootDir, absoluteFile).split(path.sep).join('/');
}

function collectHtmlFilesRecursively(dir: string): string[] {
  const results: string[] = [];
  if (!fs.existsSync(dir)) return results;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name, 'en'));

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectHtmlFilesRecursively(fullPath));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.html')) {
      results.push(fullPath);
    }
  }

  return results;
}

/**
 * Calcula una instantánea SHA-256 determinista de todos los archivos HTML en `dist/`
 * para verificar que la auditoría no modifica ningún archivo.
 */
export function computeDistHtmlIntegritySnapshot(
  distDir: string
): HtmlAuditIntegritySnapshot {
  const files = collectHtmlFilesRecursively(distDir).sort((a, b) =>
    toPosixRelative(distDir, a).localeCompare(toPosixRelative(distDir, b), 'en')
  );
  const hash = crypto.createHash('sha256');
  let totalBytes = 0;

  for (const file of files) {
    const rel = toPosixRelative(distDir, file);
    const buf = fs.readFileSync(file);
    totalBytes += buf.length;
    hash.update(rel);
    hash.update('\0');
    hash.update(buf);
    hash.update('\0');
  }

  return {
    htmlFileCount: files.length,
    totalBytes,
    combinedSha256: hash.digest('hex'),
  };
}

/**
 * Convierte la ruta relativa de un archivo HTML dentro de `dist/` a ruta URL canónica interna.
 */
export function htmlFileToRoutePath(relativeToDist: string): string {
  const posix = relativeToDist.split(path.sep).join('/').replace(/^\/+/, '');
  if (posix === 'index.html') return '/';
  if (posix === '404.html') return '/404/';
  if (posix.endsWith('/index.html')) {
    return normalizeInventoryPath('/' + posix.slice(0, -'/index.html'.length) + '/');
  }
  if (posix.endsWith('.html')) {
    return normalizeInventoryPath('/' + posix.slice(0, -'.html'.length) + '/');
  }
  return normalizeInventoryPath('/' + posix);
}

function decodeHtmlEntities(raw: string): string {
  return raw
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

function stripNonLinkMarkup(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '');
}

function getAttributeValue(attrString: string, attrName: string): string {
  const regex = new RegExp(`\\b${attrName}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>` + '`' + `]+))`, 'i');
  const match = attrString.match(regex);
  if (!match) return '';
  return decodeHtmlEntities(match[1] ?? match[2] ?? match[3] ?? '').trim();
}

function extractAnchors(html: string): ParsedAnchor[] {
  const anchors: ParsedAnchor[] = [];
  const regex = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(html)) !== null) {
    const attrs = match[1] || '';
    const inner = match[2] || '';
    const rawHref = getAttributeValue(attrs, 'href');
    const ariaLabel = getAttributeValue(attrs, 'aria-label');
    const ariaCurrent = getAttributeValue(attrs, 'aria-current');
    const imgMatch = inner.match(/<img\b[^>]*>/i);
    const imgAlt = imgMatch ? getAttributeValue(imgMatch[0], 'alt') : '';
    const text = decodeHtmlEntities(
      inner
        .replace(/<svg\b[\s\S]*?<\/svg>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
    )
      .replace(/\s+/g, ' ')
      .trim();

    const startIndex = match.index;
    const beforeContext = html.slice(Math.max(0, startIndex - 220), startIndex);

    anchors.push({
      rawHref,
      anchorText: text,
      ariaLabel,
      ariaCurrent,
      imgAlt,
      beforeContext,
      startIndex,
    });
  }

  return anchors;
}

function extractTaggedRanges(html: string, tagName: string): Array<{ start: number; end: number; inner: string }> {
  const ranges: Array<{ start: number; end: number; inner: string }> = [];
  const openRegex = new RegExp(`<${tagName}\\b[^>]*>`, 'gi');
  const tokenRegex = new RegExp(`<\\/?${tagName}\\b[^>]*>`, 'gi');

  let openMatch: RegExpExecArray | null;
  while ((openMatch = openRegex.exec(html)) !== null) {
    const start = openMatch.index;
    tokenRegex.lastIndex = openMatch.index + openMatch[0].length;
    let depth = 1;
    let end = html.length;
    let tok: RegExpExecArray | null;

    while ((tok = tokenRegex.exec(html)) !== null) {
      const isClose = tok[0].startsWith('</');
      if (isClose) {
        depth -= 1;
        if (depth === 0) {
          end = tok.index + tok[0].length;
          break;
        }
      } else if (!tok[0].endsWith('/>')) {
        depth += 1;
      }
    }

    ranges.push({
      start,
      end,
      inner: html.slice(openMatch.index + openMatch[0].length, Math.max(openMatch.index + openMatch[0].length, end - (`</${tagName}>`.length))),
    });
    openRegex.lastIndex = end;
  }

  return ranges;
}

function splitHtmlRegions(rawHtml: string): HtmlRegion[] {
  const cleaned = stripNonLinkMarkup(rawHtml);
  const bodyMatch = cleaned.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i);
  const bodyHtml = bodyMatch ? bodyMatch[1] : cleaned;

  // Extraer <main> primero para evitar confundir <header>/<footer> semánticos
  // internos de <article> o secciones con la navegación global del sitio.
  const mainRanges = extractTaggedRanges(bodyHtml, 'main');
  const mainOccupied = mainRanges.map((r) => ({ start: r.start, end: r.end }));

  const headerRanges = extractTaggedRanges(bodyHtml, 'header').filter(
    (r) => !isInsideAnyRange(r.start, mainOccupied)
  );
  const footerRanges = extractTaggedRanges(bodyHtml, 'footer').filter(
    (r) => !isInsideAnyRange(r.start, mainOccupied)
  );

  const regions: HtmlRegion[] = [];
  for (const r of headerRanges) regions.push({ scope: 'header', html: r.inner });
  for (const r of footerRanges) regions.push({ scope: 'footer', html: r.inner });
  for (const r of mainRanges) regions.push({ scope: 'main', html: r.inner });

  // Detectar enlaces fuera de header/footer/main globales
  const occupied = [
    ...headerRanges.map((r) => ({ start: r.start, end: r.end })),
    ...footerRanges.map((r) => ({ start: r.start, end: r.end })),
    ...mainRanges.map((r) => ({ start: r.start, end: r.end })),
  ].sort((a, b) => a.start - b.start);

  let cursor = 0;
  let outsideHtml = '';
  for (const occ of occupied) {
    if (occ.start > cursor) {
      outsideHtml += bodyHtml.slice(cursor, occ.start);
    }
    cursor = Math.max(cursor, occ.end);
  }
  if (cursor < bodyHtml.length) {
    outsideHtml += bodyHtml.slice(cursor);
  }
  if (/<a\b/i.test(outsideHtml)) {
    regions.push({ scope: 'outside', html: outsideHtml });
  }

  return regions;
}

function findTaggedBlockRanges(html: string, regex: RegExp): Array<{ start: number; end: number }> {
  const ranges: Array<{ start: number; end: number }> = [];
  const cloned = new RegExp(regex.source, regex.flags.includes('g') ? regex.flags : `${regex.flags}g`);
  let match: RegExpExecArray | null;
  while ((match = cloned.exec(html)) !== null) {
    ranges.push({ start: match.index, end: match.index + match[0].length });
  }
  return ranges;
}

function findSectionRangeById(html: string, headingId: string): Array<{ start: number; end: number }> {
  const marker = new RegExp(`<section\\b[^>]*aria-labelledby=["']${headingId}["'][^>]*>`, 'gi');
  const tokenRegex = /<\/?section\b[^>]*>/gi;
  const ranges: Array<{ start: number; end: number }> = [];
  let openMatch: RegExpExecArray | null;

  while ((openMatch = marker.exec(html)) !== null) {
    const start = openMatch.index;
    tokenRegex.lastIndex = openMatch.index + openMatch[0].length;
    let depth = 1;
    let end = html.length;
    let tok: RegExpExecArray | null;
    while ((tok = tokenRegex.exec(html)) !== null) {
      if (tok[0].startsWith('</')) {
        depth -= 1;
        if (depth === 0) {
          end = tok.index + tok[0].length;
          break;
        }
      } else if (!tok[0].endsWith('/>')) {
        depth += 1;
      }
    }
    ranges.push({ start, end });
    marker.lastIndex = end;
  }

  return ranges;
}

function isInsideAnyRange(index: number, ranges: Array<{ start: number; end: number }>): boolean {
  return ranges.some((r) => index >= r.start && index < r.end);
}

export interface NormalizedHrefResult {
  kind: 'internal' | 'external' | 'fragment_only' | 'mailto_or_tel' | 'other';
  normalizedPath: string | null;
  urlFormat: HtmlUrlFormat;
}

/**
 * Clasifica y normaliza un atributo `href` respecto a la página origen y el dominio del sitio.
 */
export function normalizeHtmlHref(rawHref: string, sourcePath: string): NormalizedHrefResult {
  const trimmed = (rawHref || '').trim();
  if (!trimmed) {
    return { kind: 'other', normalizedPath: null, urlFormat: 'uncertain' };
  }

  if (trimmed.startsWith('#')) {
    return { kind: 'fragment_only', normalizedPath: null, urlFormat: 'uncertain' };
  }

  if (/^(mailto|tel):/i.test(trimmed)) {
    return { kind: 'mailto_or_tel', normalizedPath: null, urlFormat: 'uncertain' };
  }

  if (/^(javascript|data|blob|vbscript):/i.test(trimmed)) {
    return { kind: 'other', normalizedPath: null, urlFormat: 'uncertain' };
  }

  // URL absoluta o protocol-relative
  if (/^https?:\/\//i.test(trimmed) || trimmed.startsWith('//')) {
    const candidate = trimmed.startsWith('//') ? `https:${trimmed}` : trimmed;
    const matchedOrigin = VALID_ORIGIN_VARIANTS.find(
      (origin) => candidate === origin || candidate.startsWith(`${origin}/`) || candidate.startsWith(`${origin}?`) || candidate.startsWith(`${origin}#`)
    );
    if (!matchedOrigin) {
      return { kind: 'external', normalizedPath: null, urlFormat: 'uncertain' };
    }
    const rest = candidate.slice(matchedOrigin.length) || '/';
    const withoutIndex = rest.replace(/^\/index\.html(?=[?#]|$)/i, '/');
    const normalized = normalizeInventoryPath(withoutIndex);
    return {
      kind: 'internal',
      normalizedPath: normalized,
      urlFormat: 'same_origin_absolute',
    };
  }

  // Esquema desconocido (ej. ftp:)
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) {
    return { kind: 'external', normalizedPath: null, urlFormat: 'uncertain' };
  }

  // Resolver ruta relativa respecto a sourcePath
  let resolvedPath: string;
  const hasQueryOrHash = /[?#]/.test(trimmed);
  let pathPart = trimmed.split('?')[0].split('#')[0] || '/';

  if (pathPart.startsWith('/')) {
    resolvedPath = pathPart;
  } else {
    try {
      const dummyBase = `${SITE_BASE_URL}${sourcePath}`;
      const u = new URL(trimmed, dummyBase);
      resolvedPath = u.pathname;
    } catch {
      return { kind: 'internal', normalizedPath: null, urlFormat: 'uncertain' };
    }
  }

  // Detectar rutas de archivos estáticos (no HTML) como PDFs o imágenes
  if (/\.(png|jpe?g|webp|svg|gif|ico|xml|txt|json|pdf|css|js|woff2?)$/i.test(resolvedPath)) {
    return { kind: 'other', normalizedPath: null, urlFormat: 'uncertain' };
  }

  if (/\/index\.html$/i.test(resolvedPath) || resolvedPath === '/index.html') {
    const stripped = resolvedPath.replace(/\/index\.html$/i, '/') || '/';
    return {
      kind: 'internal',
      normalizedPath: normalizeInventoryPath(stripped),
      urlFormat: 'root_index_html',
    };
  }

  const normalized = normalizeInventoryPath(resolvedPath);
  const hadTrailingSlash = resolvedPath === '/' || resolvedPath.endsWith('/');

  let urlFormat: HtmlUrlFormat = 'relative';
  if (hasQueryOrHash) {
    urlFormat = 'relative_with_query_or_hash';
  } else if (!hadTrailingSlash) {
    urlFormat = 'relative_no_trailing_slash';
  }

  return {
    kind: 'internal',
    normalizedPath: normalized,
    urlFormat,
  };
}

function extractCanonicalHref(html: string): string | null {
  const match = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*>/i);
  if (!match) return null;
  const href = getAttributeValue(match[0], 'href');
  return href || null;
}

const COMMERCIAL_TYPES = new Set(['book', 'commercial_hub', 'library', 'systems']);
const EDITORIAL_TYPES = new Set(['blog_article', 'blog_category', 'blog_hub']);

function classifyMainLink(options: {
  sourceNode: InternalPageNode | null;
  targetNode: InternalPageNode | null;
  sourcePath: string;
  targetPath: string | null;
  anchor: ParsedAnchor;
  breadcrumbRanges: Array<{ start: number; end: number }>;
  relatedRanges: Array<{ start: number; end: number }>;
  asideRanges: Array<{ start: number; end: number }>;
  authorNamesByArticleId: ReadonlyMap<string, string>;
  authorUrlsByArticleId: ReadonlyMap<string, string>;
}): { relationType: InternalLinkRelationType; placement: InternalLinkPlacement; notes?: string } {
  const {
    sourceNode,
    targetNode,
    anchor,
    breadcrumbRanges,
    relatedRanges,
    asideRanges,
    authorNamesByArticleId,
    authorUrlsByArticleId,
  } = options;

  // 1. Breadcrumb explícito
  if (isInsideAnyRange(anchor.startIndex, breadcrumbRanges)) {
    return { relationType: 'breadcrumb', placement: 'breadcrumb' };
  }

  // 2. Artículos relacionados en bloque blog-related-heading
  if (
    sourceNode?.type === 'blog_article' &&
    isInsideAnyRange(anchor.startIndex, relatedRanges) &&
    targetNode?.type === 'blog_article'
  ) {
    return { relationType: 'editorial_related', placement: 'related_block' };
  }

  // 3. Firma de autoría en artículo del blog (política STRUCTURAL)
  if (
    sourceNode?.type === 'blog_article' &&
    targetNode?.id === 'page-about'
  ) {
    const expectedAuthorName = (authorNamesByArticleId.get(sourceNode.id) || '').toLowerCase();
    const expectedAuthorUrl = authorUrlsByArticleId.get(sourceNode.id) || '';
    const anchorLower = anchor.anchorText.toLowerCase();
    const isByline =
      (expectedAuthorName && anchorLower === expectedAuthorName) ||
      (expectedAuthorUrl && anchor.rawHref === expectedAuthorUrl) ||
      /\bpor\s*(?:<!--\s*-->\s*)?$/i.test(anchor.beforeContext.replace(/<[^>]+>/g, ' ').trim());
    if (isByline) {
      return {
        relationType: 'author_reference',
        placement: 'body',
        notes: /^https?:\/\//i.test(anchor.rawHref)
          ? 'Firma de autoría usa URL absoluta en HTML prerenderizado (política confirmada: relativa /sobre-fg-perspectiva/; no modificado aún).'
          : undefined,
      };
    }
  }

  // 4. Enlaces entre fichas de libros (sibling_book)
  if (sourceNode?.type === 'book' && targetNode?.type === 'book') {
    return {
      relationType: 'sibling_book',
      placement: 'related_block',
      notes: 'Enlace entre fichas de libros detectado en vista individual (*View.tsx).',
    };
  }

  // 5. Páginas de directorio o utilidad
  if (sourceNode?.type === 'utility') {
    return { relationType: 'structural', placement: 'directory' };
  }

  if (sourceNode?.type === 'special') {
    return { relationType: 'structural', placement: 'directory' };
  }

  // 6. Biblioteca -> rutas comerciales / libros
  if (sourceNode?.type === 'library') {
    if (targetNode?.type === 'commercial_hub') {
      return { relationType: 'structural', placement: 'directory' };
    }
    if (targetNode?.type === 'book') {
      return { relationType: 'structural', placement: 'card_grid' };
    }
    return { relationType: 'structural', placement: 'body' };
  }

  // 7. Portada del blog y categorías del blog
  if (sourceNode?.type === 'blog_hub' || sourceNode?.type === 'blog_category') {
    if (targetNode?.type === 'blog_category' || targetNode?.type === 'blog_hub') {
      return { relationType: 'structural', placement: 'directory' };
    }
    if (targetNode?.type === 'blog_article') {
      return { relationType: 'structural', placement: 'card_grid' };
    }
  }

  // 8. Ruta comercial -> libros activos
  if (sourceNode?.type === 'commercial_hub') {
    if (targetNode?.type === 'book') {
      return { relationType: 'structural', placement: 'card_grid' };
    }
    return { relationType: 'structural', placement: 'body' };
  }

  // 9. Enlaces dentro de artículo del blog
  if (sourceNode?.type === 'blog_article') {
    // Enlaces estructurales propios del artículo hacia su categoría o portada del blog
    if (
      targetNode &&
      (targetNode.id === sourceNode.parentId || targetNode.type === 'blog_hub')
    ) {
      return { relationType: 'structural', placement: 'body' };
    }

    if (targetNode && COMMERCIAL_TYPES.has(targetNode.type)) {
      return {
        relationType: 'commercial_bridge',
        placement: isInsideAnyRange(anchor.startIndex, asideRanges) ? 'sidebar' : 'body',
      };
    }

    return {
      relationType: 'editorial_contextual',
      placement: isInsideAnyRange(anchor.startIndex, asideRanges) ? 'sidebar' : 'body',
    };
  }

  // 10. Puente editorial ↔ comercial desde otras páginas (excluyendo home/institutional/legal)
  if (
    sourceNode &&
    targetNode &&
    ((EDITORIAL_TYPES.has(sourceNode.type) && COMMERCIAL_TYPES.has(targetNode.type)) ||
      (COMMERCIAL_TYPES.has(sourceNode.type) && EDITORIAL_TYPES.has(targetNode.type)))
  ) {
    return {
      relationType: 'commercial_bridge',
      placement: isInsideAnyRange(anchor.startIndex, asideRanges) ? 'sidebar' : 'body',
    };
  }

  // 11. Resto de enlaces estructurales (home, institucional, book->route, legal)
  if (sourceNode?.type === 'home' && targetNode?.type === 'book') {
    return { relationType: 'structural', placement: 'card_grid' };
  }
  if (sourceNode?.type === 'home' && targetNode?.type === 'commercial_hub') {
    return { relationType: 'structural', placement: 'card_grid' };
  }

  return { relationType: 'structural', placement: 'body' };
}

function emptyRelationCounts(): Record<InternalLinkRelationType, number> {
  return {
    global_nav: 0,
    structural: 0,
    breadcrumb: 0,
    editorial_contextual: 0,
    editorial_related: 0,
    commercial_bridge: 0,
    sibling_book: 0,
    author_reference: 0,
  };
}

function emptyPlacementCounts(): Record<InternalLinkPlacement, number> {
  return {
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
}

function emptyMatchStatusCounts(): Record<HtmlAuditMatchStatus, number> {
  return {
    declared_and_found: 0,
    declared_not_found: 0,
    found_not_declared: 0,
    broken_target: 0,
    duplicate: 0,
    uncertain: 0,
  };
}

function emptyUrlFormatCounts(): Record<HtmlUrlFormat, number> {
  return {
    relative: 0,
    same_origin_absolute: 0,
    relative_no_trailing_slash: 0,
    relative_with_query_or_hash: 0,
    root_index_html: 0,
    uncertain: 0,
  };
}

function severityOrder(severity: HtmlAuditSeverity): number {
  switch (severity) {
    case 'critical_error':
      return 0;
    case 'warning':
      return 1;
    case 'opportunity':
      return 2;
    case 'observation':
      return 3;
  }
}

function mapRuleSeverity(severity: 'error' | 'warning' | 'opportunity' | 'observation'): HtmlAuditSeverity {
  if (severity === 'error') return 'critical_error';
  return severity;
}

/**
 * Ejecuta la auditoría completa Etapa 3D sobre los archivos HTML prerenderizados
 * de `dist/`, contrastándolos con 3A (`Site Inventory`), 3B (`Link Registry`) y
 * 3C (`Link Rules Engine`) sin modificar ningún archivo de `dist/` ni del sitio público.
 */
export function runHtmlLinkAudit(
  options: RunHtmlLinkAuditOptions = {}
): HtmlLinkAuditResult {
  const projectRoot = options.projectRoot ?? process.cwd();
  const distDirRelative = options.distDirRelative ?? 'dist';
  const distDir = path.resolve(projectRoot, distDirRelative);

  if (!fs.existsSync(distDir)) {
    throw new Error(`No se encontró el directorio "${distDirRelative}" para auditar.`);
  }

  const inventory = options.inventory ?? buildSiteInventory();
  const registry = options.registry ?? buildLinkRegistry(inventory);

  // Instantánea previa de integridad (solo lectura)
  const integrityBefore = computeDistHtmlIntegritySnapshot(distDir);

  const htmlAbsoluteFiles = collectHtmlFilesRecursively(distDir).sort((a, b) =>
    toPosixRelative(distDir, a).localeCompare(toPosixRelative(distDir, b), 'en')
  );

  // Mapa de rutas reales existentes en dist/
  const existingRoutePaths = new Set<string>();
  for (const absFile of htmlAbsoluteFiles) {
    const relToDist = toPosixRelative(distDir, absFile);
    existingRoutePaths.add(htmlFileToRoutePath(relToDist));
  }

  // Datos auxiliares reales de autoría desde los artículos
  const authorNamesByArticleId = new Map<string, string>();
  const authorUrlsByArticleId = new Map<string, string>();
  for (const art of BLOG_ARTICLE_INDEX) {
    if (art.author?.name) authorNamesByArticleId.set(art.id, art.author.name);
    if (art.author?.url) authorUrlsByArticleId.set(art.id, art.author.url);
  }

  // Índices de comparación contra 3B (sin mutar registry)
  const declaredEdges = registry.edges.filter((e) => e.status === 'declared' || e.status === 'approved');
  const declaredEdgeByTuple = new Map<string, InternalLinkEdge>();
  const declaredEdgeByPair = new Map<string, InternalLinkEdge[]>();
  for (const edge of declaredEdges) {
    const tuple = `${edge.sourceId}|${edge.targetId}|${edge.relationType}|${edge.placement}`;
    declaredEdgeByTuple.set(tuple, edge);
    const pair = `${edge.sourceId}|${edge.targetId}`;
    const list = declaredEdgeByPair.get(pair) ?? [];
    list.push(edge);
    declaredEdgeByPair.set(pair, list);
  }

  const declaredGlobalNavByKey = new Map<string, (typeof registry.globalNav)[number]>();
  for (const nav of registry.globalNav) {
    declaredGlobalNavByKey.set(`${nav.placement}|${nav.targetId}`, nav);
  }

  // Estructuras de acumulación
  const detectedLinks: HtmlDetectedLinkRecord[] = [];
  const fileCoverage: HtmlAuditFileCoverage[] = [];
  const htmlFilesWithoutInventoryNode: string[] = [];
  const matchedEdgeHits = new Map<string, { count: number; files: Set<string>; formats: Set<HtmlUrlFormat> }>();
  const matchedGlobalNavHits = new Map<string, { count: number; files: Set<string>; formats: Set<HtmlUrlFormat> }>();
  const seenDeclaredPrimaryTuple = new Set<string>();
  const seenFoundPrimaryTuple = new Set<string>();
  const duplicateMap = new Map<string, {
    sourcePath: string;
    targetPath: string;
    placement: InternalLinkPlacement;
    occurrences: number;
    relationTypes: Set<InternalLinkRelationType>;
    anchors: Set<string>;
    scope: 'global_nav' | 'main';
  }>();
  const foundNotDeclaredMap = new Map<string, {
    sourcePath: string;
    sourceNodeId: string | null;
    targetPath: string;
    targetNodeId: string | null;
    relationType: InternalLinkRelationType;
    placement: InternalLinkPlacement;
    occurrences: number;
    anchors: Set<string>;
    urlFormats: Set<HtmlUrlFormat>;
  }>();

  const excludedLinks: HtmlAuditExcludedLinksCount = {
    external: 0,
    fragmentOnly: 0,
    mailtoOrTel: 0,
    otherNonNavigable: 0,
  };

  let headerInternalOccurrences = 0;
  let footerInternalOccurrences = 0;
  let mainInternalOccurrences = 0;
  let outsideLayoutInternalOccurrences = 0;
  let foundNotDeclaredGlobalNavOccurrences = 0;
  let absoluteInternalLinksCount = 0;
  let nonTrailingSlashInternalLinksCount = 0;
  let linkSequence = 0;

  for (const absFile of htmlAbsoluteFiles) {
    const relToDist = toPosixRelative(distDir, absFile);
    const sourceHtmlFile = `${distDirRelative}/${relToDist}`;
    const sourcePath = htmlFileToRoutePath(relToDist);
    const sourceNode = inventory.byPath[sourcePath] ?? null;
    if (!sourceNode) {
      htmlFilesWithoutInventoryNode.push(sourceHtmlFile);
    }

    const html = fs.readFileSync(absFile, 'utf-8');
    const canonicalHref = extractCanonicalHref(html);
    let canonicalMatchesInventory: boolean | null = null;
    if (sourceNode && sourceNode.canonicalUrl) {
      canonicalMatchesInventory = canonicalHref === sourceNode.canonicalUrl;
    }

    const regions = splitHtmlRegions(html);
    let fileHeaderCount = 0;
    let fileFooterCount = 0;
    let fileMainCount = 0;
    let fileInternalCount = 0;

    // Rastrear duplicados dentro de <main> en esta página
    const mainTargetCount = new Map<string, number>();

    const regionBuffers: HtmlDetectedLinkRecord[] = [];

    for (const region of regions) {
      const navRanges =
        region.scope === 'main'
          ? extractTaggedRanges(region.html, 'nav').map((r) => ({ start: r.start, end: r.end }))
          : [];
      const breadcrumbRanges =
        region.scope === 'main'
          ? findTaggedBlockRanges(region.html, /<nav\b[^>]*aria-label=["']breadcrumb["'][^>]*>[\s\S]*?<\/nav>/gi)
          : [];
      const relatedRanges =
        region.scope === 'main'
          ? findSectionRangeById(region.html, 'blog-related-heading')
          : [];
      const asideRanges =
        region.scope === 'main'
          ? findTaggedBlockRanges(region.html, /<aside\b[^>]*>[\s\S]*?<\/aside>/gi)
          : [];

      const anchors = extractAnchors(region.html);
      const regionTupleCounts = new Map<string, number>();

      for (const anchor of anchors) {
        const normalized = normalizeHtmlHref(anchor.rawHref, sourcePath);
        if (normalized.kind === 'external') {
          excludedLinks.external += 1;
          continue;
        }
        if (normalized.kind === 'fragment_only') {
          excludedLinks.fragmentOnly += 1;
          continue;
        }
        if (normalized.kind === 'mailto_or_tel') {
          excludedLinks.mailtoOrTel += 1;
          continue;
        }
        if (normalized.kind === 'other') {
          excludedLinks.otherNonNavigable += 1;
          continue;
        }

        linkSequence += 1;
        fileInternalCount += 1;
        const targetPath = normalized.normalizedPath;
        const targetNode = targetPath ? inventory.byPath[targetPath] ?? null : null;

        if (normalized.urlFormat === 'same_origin_absolute') {
          absoluteInternalLinksCount += 1;
        } else if (normalized.urlFormat === 'relative_no_trailing_slash') {
          nonTrailingSlashInternalLinksCount += 1;
        }

        let relationType: InternalLinkRelationType;
        let placement: InternalLinkPlacement;
        let notes: string | undefined;
        let inGlobalNav = false;

        if (region.scope === 'header') {
          headerInternalOccurrences += 1;
          fileHeaderCount += 1;
          relationType = 'global_nav';
          placement = 'header';
          inGlobalNav = true;
        } else if (region.scope === 'footer') {
          footerInternalOccurrences += 1;
          fileFooterCount += 1;
          relationType = 'global_nav';
          placement = 'footer';
          inGlobalNav = true;
        } else if (region.scope === 'main') {
          mainInternalOccurrences += 1;
          fileMainCount += 1;
          const classified = classifyMainLink({
            sourceNode,
            targetNode,
            sourcePath,
            targetPath,
            anchor,
            breadcrumbRanges,
            relatedRanges,
            asideRanges,
            authorNamesByArticleId,
            authorUrlsByArticleId,
          });
          relationType = classified.relationType;
          placement = classified.placement;
          notes = classified.notes;
          if (targetPath) {
            mainTargetCount.set(targetPath, (mainTargetCount.get(targetPath) || 0) + 1);
          }
        } else {
          outsideLayoutInternalOccurrences += 1;
          relationType = 'structural';
          placement = 'other';
          notes = 'Enlace detectado fuera de <header>, <main> y <footer>.';
        }

        const effectiveAnchorText = anchor.anchorText || anchor.ariaLabel || anchor.imgAlt || '';
        const isEmptyVisibleText = anchor.anchorText.length === 0;
        const anchorQuality = isGenericOrEmptyAnchor(effectiveAnchorText);
        const isGenericAnchor = anchorQuality === 'generic';
        const isSelfLink = Boolean(targetPath && targetPath === sourcePath);
        const isActiveNavCurrentPage = Boolean(
          isSelfLink &&
          region.scope === 'main' &&
          anchor.ariaCurrent.toLowerCase() === 'page' &&
          isInsideAnyRange(anchor.startIndex, navRanges)
        );

        const targetExistsInInventory = Boolean(targetNode);
        const targetExistsInDist = Boolean(targetPath && existingRoutePaths.has(targetPath));
        const isBrokenTarget = !targetPath || !targetExistsInDist || !targetExistsInInventory;

        const regionKey = `${placement}|${relationType}|${targetPath ?? anchor.rawHref}`;
        const prevRegionCount = regionTupleCounts.get(regionKey) || 0;
        regionTupleCounts.set(regionKey, prevRegionCount + 1);
        const isDuplicateInSameRegion = prevRegionCount > 0;

        // Contrastar contra 3B Link Registry
        let matchedRegistryId: string | null = null;
        let matchedRegistryStatus: HtmlDetectedLinkRecord['matchedRegistryStatus'] = null;
        let matchStatus: HtmlAuditMatchStatus;

        if (normalized.urlFormat === 'uncertain' || !targetPath) {
          matchStatus = 'uncertain';
        } else if (isBrokenTarget) {
          matchStatus = 'broken_target';
        } else if (inGlobalNav && targetNode) {
          const gnav = declaredGlobalNavByKey.get(`${placement}|${targetNode.id}`);
          if (gnav) {
            matchedRegistryId = gnav.id;
            matchedRegistryStatus = gnav.status;
            const hit = matchedGlobalNavHits.get(gnav.id) ?? {
              count: 0,
              files: new Set<string>(),
              formats: new Set<HtmlUrlFormat>(),
            };
            hit.count += 1;
            hit.files.add(sourceHtmlFile);
            hit.formats.add(normalized.urlFormat);
            matchedGlobalNavHits.set(gnav.id, hit);

            const primaryKey = `gnav|${sourcePath}|${gnav.id}`;
            if (seenDeclaredPrimaryTuple.has(primaryKey)) {
              matchStatus = 'duplicate';
            } else {
              seenDeclaredPrimaryTuple.add(primaryKey);
              matchStatus = 'declared_and_found';
            }
          } else {
            foundNotDeclaredGlobalNavOccurrences += 1;
            const primaryKey = `gnav-nd|${sourcePath}|${placement}|${targetPath}`;
            if (seenFoundPrimaryTuple.has(primaryKey)) {
              matchStatus = 'duplicate';
            } else {
              seenFoundPrimaryTuple.add(primaryKey);
              matchStatus = 'found_not_declared';
            }
          }
        } else if (sourceNode && targetNode) {
          const exactTuple = `${sourceNode.id}|${targetNode.id}|${relationType}|${placement}`;
          let matchedEdge = declaredEdgeByTuple.get(exactTuple);
          if (!matchedEdge) {
            const pairEdges = declaredEdgeByPair.get(`${sourceNode.id}|${targetNode.id}`);
            if (pairEdges) {
              matchedEdge = pairEdges.find((e) => e.relationType === relationType);
            }
          }

          if (matchedEdge) {
            matchedRegistryId = matchedEdge.id;
            matchedRegistryStatus = matchedEdge.status;
            const hit = matchedEdgeHits.get(matchedEdge.id) ?? {
              count: 0,
              files: new Set<string>(),
              formats: new Set<HtmlUrlFormat>(),
            };
            hit.count += 1;
            hit.files.add(sourceHtmlFile);
            hit.formats.add(normalized.urlFormat);
            matchedEdgeHits.set(matchedEdge.id, hit);

            const primaryKey = `edge|${sourcePath}|${matchedEdge.id}`;
            if (seenDeclaredPrimaryTuple.has(primaryKey)) {
              matchStatus = 'duplicate';
            } else {
              seenDeclaredPrimaryTuple.add(primaryKey);
              matchStatus = 'declared_and_found';
            }
          } else {
            const ndKey = `${sourcePath}|${targetPath}|${relationType}|${placement}`;
            const ndEntry = foundNotDeclaredMap.get(ndKey) ?? {
              sourcePath,
              sourceNodeId: sourceNode.id,
              targetPath,
              targetNodeId: targetNode.id,
              relationType,
              placement,
              occurrences: 0,
              anchors: new Set<string>(),
              urlFormats: new Set<HtmlUrlFormat>(),
            };
            ndEntry.occurrences += 1;
            if (effectiveAnchorText) ndEntry.anchors.add(effectiveAnchorText);
            ndEntry.urlFormats.add(normalized.urlFormat);
            foundNotDeclaredMap.set(ndKey, ndEntry);

            if (seenFoundPrimaryTuple.has(ndKey)) {
              matchStatus = 'duplicate';
            } else {
              seenFoundPrimaryTuple.add(ndKey);
              matchStatus = 'found_not_declared';
            }
          }
        } else {
          matchStatus = 'uncertain';
        }

        const record: HtmlDetectedLinkRecord = {
          id: `det-${String(linkSequence).padStart(5, '0')}`,
          sourceHtmlFile,
          sourcePath,
          sourceNodeId: sourceNode?.id ?? null,
          rawHref: anchor.rawHref,
          normalizedTargetPath: targetPath,
          urlFormat: normalized.urlFormat,
          targetNodeId: targetNode?.id ?? null,
          anchorText: anchor.anchorText,
          ariaLabel: anchor.ariaLabel,
          effectiveAnchorText,
          isEmptyVisibleText,
          isGenericAnchor,
          relationType,
          placement,
          status: 'detected',
          matchStatus,
          matchedRegistryId,
          matchedRegistryStatus,
          isDuplicateInSameRegion,
          isDuplicateTargetInMain: false,
          isSelfLink,
          inGlobalNav,
          ...(anchor.ariaCurrent ? { ariaCurrent: anchor.ariaCurrent } : {}),
          ...(isActiveNavCurrentPage ? { isActiveNavCurrentPage: true } : {}),
          ...(notes ? { notes } : {}),
        };

        regionBuffers.push(record);

        if (targetPath) {
          const dupScope: 'global_nav' | 'main' = inGlobalNav ? 'global_nav' : 'main';
          const dupKey = `${dupScope}|${sourcePath}|${targetPath}|${placement}`;
          const dupEntry = duplicateMap.get(dupKey) ?? {
            sourcePath,
            targetPath,
            placement,
            occurrences: 0,
            relationTypes: new Set<InternalLinkRelationType>(),
            anchors: new Set<string>(),
            scope: dupScope,
          };
          dupEntry.occurrences += 1;
          dupEntry.relationTypes.add(relationType);
          if (effectiveAnchorText) dupEntry.anchors.add(effectiveAnchorText);
          duplicateMap.set(dupKey, dupEntry);
        }
      }
    }

    for (const rec of regionBuffers) {
      if (!rec.inGlobalNav && rec.normalizedTargetPath) {
        rec.isDuplicateTargetInMain = (mainTargetCount.get(rec.normalizedTargetPath) || 0) > 1;
      }
      detectedLinks.push(rec);
    }

    fileCoverage.push({
      htmlFile: sourceHtmlFile,
      routePath: sourcePath,
      inInventory: Boolean(sourceNode),
      nodeId: sourceNode?.id ?? null,
      canonicalMatchesInventory,
      internalLinksCount: fileInternalCount,
      headerLinksCount: fileHeaderCount,
      footerLinksCount: fileFooterCount,
      mainLinksCount: fileMainCount,
    });
  }

  // Comparación declarada vs encontrada: edges (3B)
  const declaredEdgesComparison: HtmlAuditDeclaredComparisonItem[] = declaredEdges.map((edge) => {
    const hit = matchedEdgeHits.get(edge.id);
    const sourceNode = inventory.byId[edge.sourceId];
    const targetNode = inventory.byId[edge.targetId];
    return {
      registryId: edge.id,
      registryType: 'edge',
      sourceId: edge.sourceId,
      sourcePath: sourceNode?.path ?? null,
      targetId: edge.targetId,
      targetPath: targetNode?.path ?? edge.targetId,
      relationType: edge.relationType,
      placement: edge.placement,
      expectedAnchorText: edge.anchorText,
      status: 'declared',
      foundInHtml: Boolean(hit && hit.count > 0),
      detectedOccurrences: hit?.count ?? 0,
      htmlFilesCount: hit?.files.size ?? 0,
      matchedUrlFormats: hit ? Array.from(hit.formats).sort() : [],
      ...(edge.notes ? { notes: edge.notes } : {}),
    };
  });

  // Comparación declarada vs encontrada: globalNav (3B)
  const declaredGlobalNavComparison: HtmlAuditDeclaredComparisonItem[] = registry.globalNav.map((nav) => {
    const hit = matchedGlobalNavHits.get(nav.id);
    return {
      registryId: nav.id,
      registryType: 'global_nav',
      sourceId: null,
      sourcePath: null,
      targetId: nav.targetId,
      targetPath: nav.targetPath,
      relationType: nav.relationType,
      placement: nav.placement,
      expectedAnchorText: nav.anchorText,
      status: 'declared',
      foundInHtml: Boolean(hit && hit.count > 0),
      detectedOccurrences: hit?.count ?? 0,
      htmlFilesCount: hit?.files.size ?? 0,
      matchedUrlFormats: hit ? Array.from(hit.formats).sort() : [],
      ...(nav.notes ? { notes: nav.notes } : {}),
    };
  });

  // Grupos duplicados (solo con occurrences > 1)
  const duplicateGroups: HtmlAuditDuplicateGroup[] = [];
  for (const entry of duplicateMap.values()) {
    if (entry.occurrences <= 1) continue;
    const relTypes = Array.from(entry.relationTypes).sort();
    let classification: HtmlAuditDuplicateGroup['classification'] = 'structural_repeat';
    if (entry.scope === 'global_nav' && entry.placement === 'header') {
      classification = 'expected_responsive_nav';
    } else if (entry.placement === 'card_grid') {
      classification = 'card_grid_repeat';
    } else if (
      relTypes.some((t) => t === 'editorial_related' || t === 'editorial_contextual' || t === 'commercial_bridge')
    ) {
      classification = 'editorial_repeat';
    }

    duplicateGroups.push({
      sourcePath: entry.sourcePath,
      targetPath: entry.targetPath,
      placement: entry.placement,
      occurrences: entry.occurrences,
      relationTypes: relTypes,
      anchors: Array.from(entry.anchors).sort(),
      scope: entry.scope,
      classification,
    });
  }
  duplicateGroups.sort((a, b) =>
    a.scope.localeCompare(b.scope) ||
    a.sourcePath.localeCompare(b.sourcePath) ||
    a.targetPath.localeCompare(b.targetPath) ||
    a.placement.localeCompare(b.placement)
  );

  // Pares encontrados no declarados (en <main>)
  const foundNotDeclaredPairs: HtmlAuditFoundNotDeclaredPair[] = Array.from(foundNotDeclaredMap.values())
    .map((entry) => ({
      sourcePath: entry.sourcePath,
      sourceNodeId: entry.sourceNodeId,
      targetPath: entry.targetPath,
      targetNodeId: entry.targetNodeId,
      relationType: entry.relationType,
      placement: entry.placement,
      status: 'detected' as const,
      occurrences: entry.occurrences,
      anchors: Array.from(entry.anchors).sort(),
      urlFormats: Array.from(entry.urlFormats).sort(),
    }))
    .sort((a, b) =>
      a.relationType.localeCompare(b.relationType) ||
      a.sourcePath.localeCompare(b.sourcePath) ||
      a.targetPath.localeCompare(b.targetPath)
    );

  // Reporte específico de enlaces entre las 23 fichas de libros (sibling_book)
  const bookNodes = inventory.nodes.filter((n) => n.type === 'book');
  const bookPairMap = new Map<string, HtmlAuditBookPair>();
  let totalSiblingBookOccurrences = 0;

  for (const link of detectedLinks) {
    if (link.relationType !== 'sibling_book' || !link.sourceNodeId || !link.targetNodeId) continue;
    totalSiblingBookOccurrences += 1;
    const key = `${link.sourceNodeId}|${link.targetNodeId}|${link.placement}`;
    const src = inventory.byId[link.sourceNodeId];
    const tgt = inventory.byId[link.targetNodeId];
    const srcCat = src?.commercialCategories[0] ?? null;
    const tgtCat = tgt?.commercialCategories[0] ?? null;

    const existing = bookPairMap.get(key);
    if (existing) {
      existing.occurrences += 1;
    } else {
      bookPairMap.set(key, {
        sourceId: link.sourceNodeId,
        sourcePath: link.sourcePath,
        sourceCategory: srcCat,
        targetId: link.targetNodeId,
        targetPath: link.normalizedTargetPath ?? '',
        targetCategory: tgtCat,
        sameCategory: Boolean(srcCat && tgtCat && srcCat === tgtCat),
        anchorText: link.effectiveAnchorText,
        occurrences: 1,
        placement: link.placement,
      });
    }
  }

  const bookPairs = Array.from(bookPairMap.values()).sort((a, b) =>
    a.sourcePath.localeCompare(b.sourcePath) || a.targetPath.localeCompare(b.targetPath)
  );
  const booksWithOut = new Set(bookPairs.map((p) => p.sourcePath));
  const booksWithIn = new Set(bookPairs.map((p) => p.targetPath));

  const siblingBookReport: HtmlAuditBookGraphReport = {
    totalBookPages: bookNodes.length,
    inspectedBookPages: bookNodes.filter((b) => existingRoutePaths.has(b.path)).length,
    totalSiblingBookOccurrences,
    uniqueSiblingBookPairs: bookPairs.length,
    sameCategoryPairs: bookPairs.filter((p) => p.sameCategory).length,
    crossCategoryPairs: bookPairs.filter((p) => !p.sameCategory).length,
    booksWithOutgoingSiblingLinks: booksWithOut.size,
    booksWithoutOutgoingSiblingLinks: bookNodes
      .filter((b) => !booksWithOut.has(b.path))
      .map((b) => b.path)
      .sort(),
    booksWithoutIncomingSiblingLinks: bookNodes
      .filter((b) => !booksWithIn.has(b.path))
      .map((b) => b.path)
      .sort(),
    pairs: bookPairs,
  };

  // Integración con 3C Link Rules Engine:
  // (a) Baseline sobre el registro declarativo 3B
  const rulesBaseline = evaluateLinkRules(inventory, registry);

  // (b) Evaluación en memoria sobre aristas únicas realmente detectadas en <main>
  //     con estado 'detected' (sin modificar 3B ni promover a 'approved')
  const detectedEdgeByTuple = new Map<string, InternalLinkEdge>();
  let detectedEdgeSeq = 0;
  for (const link of detectedLinks) {
    if (link.inGlobalNav) continue;
    // Excluir exclusivamente autoenlaces de navegación activa (<nav> + aria-current="page")
    // para que no se clasifiquen como error crítico; cualquier otro autoenlace sí llega a 3C.
    if (link.isActiveNavCurrentPage) continue;
    if (!link.sourceNodeId || !link.targetNodeId || !link.normalizedTargetPath) continue;
    if (link.matchStatus === 'broken_target' || link.matchStatus === 'uncertain') continue;

    // Elegir la mejor versión del anchor (preferir texto visible no vacío)
    const tuple = `${link.sourceNodeId}|${link.targetNodeId}|${link.relationType}|${link.placement}`;
    const existing = detectedEdgeByTuple.get(tuple);
    if (existing) {
      if (isGenericOrEmptyAnchor(existing.anchorText) && !isGenericOrEmptyAnchor(link.effectiveAnchorText)) {
        existing.anchorText = link.effectiveAnchorText;
      }
      continue;
    }

    detectedEdgeSeq += 1;
    detectedEdgeByTuple.set(tuple, {
      id: `det-edge-${String(detectedEdgeSeq).padStart(4, '0')}`,
      sourceId: link.sourceNodeId,
      targetId: link.targetNodeId,
      relationType: link.relationType,
      placement: link.placement,
      anchorText: link.effectiveAnchorText,
      status: 'detected',
      editorialReason: 'Extraído automáticamente del HTML prerenderizado (Etapa 3D).',
      createdAt: inventory.generatedAt,
      lastValidatedAt: inventory.generatedAt,
    });
  }

  const detectedRegistry: LinkRegistryResult = {
    generatedAt: inventory.generatedAt,
    globalNav: registry.globalNav,
    edges: Array.from(detectedEdgeByTuple.values()),
    byId: Object.fromEntries(Array.from(detectedEdgeByTuple.values()).map((e) => [e.id, e])),
    pendingDataSources: registry.pendingDataSources,
  };
  const rulesOnDetected = evaluateLinkRules(inventory, detectedRegistry);

  // Consolidación de incidencias clasificadas en 4 severidades
  const issues: HtmlAuditIssue[] = [];

  const brokenTargets = detectedLinks.filter((l) => l.matchStatus === 'broken_target');
  const uncertainLinks = detectedLinks.filter((l) => l.matchStatus === 'uncertain');

  for (const broken of brokenTargets) {
    issues.push({
      severity: 'critical_error',
      ruleId: 'HTML_BROKEN_TARGET',
      message: `Enlace interno roto o destino inexistente en "${broken.sourcePath}": "${broken.rawHref}" (normalizado: "${broken.normalizedTargetPath ?? 'n/a'}").`,
      sourcePath: broken.sourcePath,
      sourceHtmlFile: broken.sourceHtmlFile,
      targetPath: broken.normalizedTargetPath ?? undefined,
      rawHref: broken.rawHref,
      relationType: broken.relationType,
      placement: broken.placement,
    });
  }

  for (const unc of uncertainLinks) {
    issues.push({
      severity: 'warning',
      ruleId: 'HTML_UNCERTAIN_LINK',
      message: `Enlace interno ambiguo o no resoluble con certeza en "${unc.sourcePath}": "${unc.rawHref}".`,
      sourcePath: unc.sourcePath,
      sourceHtmlFile: unc.sourceHtmlFile,
      rawHref: unc.rawHref,
      relationType: unc.relationType,
      placement: unc.placement,
    });
  }

  // Declaradas no encontradas en HTML
  for (const item of declaredEdgesComparison) {
    if (!item.foundInHtml) {
      issues.push({
        severity: 'warning',
        ruleId: 'DECLARED_EDGE_NOT_FOUND_IN_HTML',
        message: `Relación declarada "${item.registryId}" (${item.sourcePath} -> ${item.targetPath}, ${item.relationType}) no fue encontrada en el HTML prerenderizado.`,
        sourcePath: item.sourcePath ?? undefined,
        targetPath: item.targetPath,
        relationType: item.relationType,
        placement: item.placement,
        matchedRegistryId: item.registryId,
      });
    }
  }
  for (const item of declaredGlobalNavComparison) {
    if (!item.foundInHtml) {
      issues.push({
        severity: 'warning',
        ruleId: 'DECLARED_GLOBAL_NAV_NOT_FOUND_IN_HTML',
        message: `Entrada globalNav declarada "${item.registryId}" (${item.placement} -> ${item.targetPath}) no fue encontrada en ningún HTML.`,
        targetPath: item.targetPath,
        relationType: item.relationType,
        placement: item.placement,
        matchedRegistryId: item.registryId,
      });
    }
  }

  // Enlaces internos absolutos detectados en HTML (p. ej. author_reference)
  for (const link of detectedLinks) {
    if (link.urlFormat === 'same_origin_absolute') {
      issues.push({
        severity: 'observation',
        ruleId: 'ABSOLUTE_INTERNAL_URL_IN_HTML',
        message: `Enlace interno usa URL absoluta en "${link.sourcePath}": "${link.rawHref}" (${link.relationType}). Política confirmada: usar ruta relativa.`,
        sourcePath: link.sourcePath,
        sourceHtmlFile: link.sourceHtmlFile,
        targetPath: link.normalizedTargetPath ?? undefined,
        rawHref: link.rawHref,
        relationType: link.relationType,
        placement: link.placement,
      });
    } else if (link.urlFormat === 'relative_no_trailing_slash') {
      issues.push({
        severity: 'observation',
        ruleId: 'INTERNAL_URL_WITHOUT_TRAILING_SLASH',
        message: `Enlace interno sin barra final en "${link.sourcePath}": "${link.rawHref}" (normalizado: "${link.normalizedTargetPath}").`,
        sourcePath: link.sourcePath,
        sourceHtmlFile: link.sourceHtmlFile,
        targetPath: link.normalizedTargetPath ?? undefined,
        rawHref: link.rawHref,
      });
    }
  }

  // Anchors vacíos o genéricos detectados en HTML (agrupados sin ocultar)
  for (const link of detectedLinks) {
    if (link.isEmptyVisibleText && !link.effectiveAnchorText) {
      issues.push({
        severity: 'warning',
        ruleId: 'HTML_EMPTY_ANCHOR_NO_ARIA',
        message: `Enlace sin texto visible ni nombre accesible (aria-label/alt) en "${link.sourcePath}" -> "${link.normalizedTargetPath ?? link.rawHref}".`,
        sourcePath: link.sourcePath,
        sourceHtmlFile: link.sourceHtmlFile,
        targetPath: link.normalizedTargetPath ?? undefined,
        relationType: link.relationType,
        placement: link.placement,
      });
    } else if (link.isGenericAnchor) {
      issues.push({
        severity: 'warning',
        ruleId: 'HTML_GENERIC_ANCHOR',
        message: `Anchor genérico "${link.effectiveAnchorText}" en "${link.sourcePath}" -> "${link.normalizedTargetPath ?? link.rawHref}".`,
        sourcePath: link.sourcePath,
        sourceHtmlFile: link.sourceHtmlFile,
        targetPath: link.normalizedTargetPath ?? undefined,
        relationType: link.relationType,
        placement: link.placement,
      });
    }
  }

  // Autoenlaces de navegación activa (<nav> + aria-current="page"): solo observation
  const activeNavCurrentPageLinks = detectedLinks.filter((l) => l.isActiveNavCurrentPage);
  for (const activeLink of activeNavCurrentPageLinks) {
    issues.push({
      severity: 'observation',
      ruleId: 'ACTIVE_NAV_CURRENT_PAGE_LINK',
      message: `Enlace de navegación activa en "${activeLink.sourcePath}" dentro de <nav> con aria-current="page" ("${activeLink.effectiveAnchorText}"). No constituye un defecto ni un autoenlace accidental.`,
      sourcePath: activeLink.sourcePath,
      sourceHtmlFile: activeLink.sourceHtmlFile,
      targetPath: activeLink.normalizedTargetPath ?? undefined,
      rawHref: activeLink.rawHref,
      relationType: activeLink.relationType,
      placement: activeLink.placement,
    });
  }

  // Incorporar violaciones de 3C evaluadas sobre aristas detectadas
  for (const v of rulesOnDetected.violations) {
    if (v.ruleId === 'DECLARED_NOT_YET_HTML_VERIFIED') continue;
    issues.push({
      severity: mapRuleSeverity(v.severity),
      ruleId: `RULES_3C_${v.ruleId}`,
      message: v.message,
      sourcePath: v.sourceId ? inventory.byId[v.sourceId]?.path : undefined,
      targetPath: v.targetId ? inventory.byId[v.targetId]?.path : undefined,
      relationType: v.relationType,
      placement: v.placement,
      matchedRegistryId: v.edgeId,
    });
  }

  // Diferencias found_not_declared en <main> (solo observación, no se aprueban automáticamente)
  const siblingNotDeclaredCount = foundNotDeclaredPairs.filter((p) => p.relationType === 'sibling_book').length;
  if (siblingNotDeclaredCount > 0) {
    issues.push({
      severity: 'observation',
      ruleId: 'SIBLING_BOOK_LINKS_NOT_DECLARED_IN_REGISTRY',
      message: `Se detectaron ${siblingNotDeclaredCount} relaciones únicas "sibling_book" en las vistas HTML de libros que todavía no están declaradas en 3B Link Registry (estado mantenido como "detected").`,
    });
  }

  // Libros sin enlaces sibling_book salientes/entrantes
  if (siblingBookReport.booksWithoutOutgoingSiblingLinks.length > 0) {
    issues.push({
      severity: 'opportunity',
      ruleId: 'BOOKS_WITHOUT_SIBLING_OUTBOUND',
      message: `${siblingBookReport.booksWithoutOutgoingSiblingLinks.length} fichas de libro no enlazan a ningún otro libro hermano desde <main>.`,
    });
  }
  if (siblingBookReport.booksWithoutIncomingSiblingLinks.length > 0) {
    issues.push({
      severity: 'opportunity',
      ruleId: 'BOOKS_WITHOUT_SIBLING_INBOUND',
      message: `${siblingBookReport.booksWithoutIncomingSiblingLinks.length} fichas de libro no reciben enlaces entrantes "sibling_book" desde otras fichas.`,
    });
  }

  // Observación sobre duplicados en <main> (card_grid / structural / editorial)
  const dupMainCount = duplicateGroups.filter((g) => g.scope === 'main').length;
  if (dupMainCount > 0) {
    const editorialRepeatCount = duplicateGroups.filter((g) => g.classification === 'editorial_repeat').length;
    issues.push({
      severity: editorialRepeatCount > 0 ? 'observation' : 'observation',
      ruleId: 'HTML_DUPLICATE_MAIN_LINKS_SUMMARY',
      message: `Se identificaron ${dupMainCount} pares (origen, destino, ubicación) repetidos dentro de <main> (${editorialRepeatCount} de tipo editorial/relacionado en tarjetas con imagen+título+CTA).`,
    });
  }

  // Ordenar incidencias determinísticamente
  issues.sort((a, b) =>
    severityOrder(a.severity) - severityOrder(b.severity) ||
    a.ruleId.localeCompare(b.ruleId) ||
    (a.sourcePath ?? '').localeCompare(b.sourcePath ?? '') ||
    (a.targetPath ?? '').localeCompare(b.targetPath ?? '') ||
    a.message.localeCompare(b.message)
  );

  // Estadísticas finales
  const byRelationType = emptyRelationCounts();
  const byPlacement = emptyPlacementCounts();
  const byMatchStatus = emptyMatchStatusCounts();
  const byUrlFormat = emptyUrlFormatCounts();
  const bySeverity: Record<HtmlAuditSeverity, number> = {
    critical_error: 0,
    warning: 0,
    opportunity: 0,
    observation: 0,
  };

  for (const link of detectedLinks) {
    byRelationType[link.relationType] += 1;
    byPlacement[link.placement] += 1;
    byMatchStatus[link.matchStatus] += 1;
    byUrlFormat[link.urlFormat] += 1;
  }
  byMatchStatus.declared_not_found =
    declaredEdgesComparison.filter((i) => !i.foundInHtml).length +
    declaredGlobalNavComparison.filter((i) => !i.foundInHtml).length;

  for (const issue of issues) {
    bySeverity[issue.severity] += 1;
  }

  const inventoryNodesWithoutHtml = inventory.nodes
    .filter((n) => !existingRoutePaths.has(n.path))
    .map((n) => `${n.path} (${n.status})`)
    .sort();

  // Instantánea posterior de integridad: garantiza cero alteración de dist/
  const integrityAfter = computeDistHtmlIntegritySnapshot(distDir);
  const distUnchanged =
    integrityBefore.htmlFileCount === integrityAfter.htmlFileCount &&
    integrityBefore.totalBytes === integrityAfter.totalBytes &&
    integrityBefore.combinedSha256 === integrityAfter.combinedSha256;

  return {
    schemaVersion: '1.0',
    distDirRelative,
    inventoryGeneratedAt: inventory.generatedAt,
    registryGeneratedAt: registry.generatedAt,
    rulesEvaluatedAt: rulesBaseline.evaluatedAt,
    integrityBefore,
    integrityAfter,
    distUnchanged,
    summary: {
      htmlFilesInspected: htmlAbsoluteFiles.length,
      inventoryNodesTotal: inventory.nodes.length,
      inventoryNodesWithHtml: inventory.nodes.length - inventoryNodesWithoutHtml.length,
      inventoryNodesWithoutHtml,
      htmlFilesWithoutInventoryNode,
      totalInternalLinkOccurrences: detectedLinks.length,
      headerInternalOccurrences,
      footerInternalOccurrences,
      mainInternalOccurrences,
      outsideLayoutInternalOccurrences,
      excludedLinks,
      byRelationType,
      byPlacement,
      byMatchStatus,
      byUrlFormat,
      bySeverity,
      declaredEdgesTotal: declaredEdgesComparison.length,
      declaredEdgesFound: declaredEdgesComparison.filter((i) => i.foundInHtml).length,
      declaredEdgesNotFound: declaredEdgesComparison.filter((i) => !i.foundInHtml).length,
      declaredGlobalNavTotal: declaredGlobalNavComparison.length,
      declaredGlobalNavFound: declaredGlobalNavComparison.filter((i) => i.foundInHtml).length,
      declaredGlobalNavNotFound: declaredGlobalNavComparison.filter((i) => !i.foundInHtml).length,
      foundNotDeclaredMainPairs: foundNotDeclaredPairs.length,
      foundNotDeclaredGlobalNavOccurrences,
      brokenTargetsCount: brokenTargets.length,
      uncertainLinksCount: uncertainLinks.length,
      duplicateMainGroupsCount: dupMainCount,
      duplicateGlobalNavGroupsCount: duplicateGroups.filter((g) => g.scope === 'global_nav').length,
      absoluteInternalLinksCount,
      nonTrailingSlashInternalLinksCount,
      activeNavCurrentPageLinksCount: activeNavCurrentPageLinks.length,
      statusSeparation: {
        declaredCount: declaredEdgesComparison.length + declaredGlobalNavComparison.length,
        detectedCount: detectedLinks.length,
        approvedCount: registry.edges.filter((e) => e.status === 'approved').length,
        autoPromotedToApproved: 0,
      },
    },
    fileCoverage,
    declaredEdgesComparison,
    declaredGlobalNavComparison,
    foundNotDeclaredPairs,
    brokenTargets,
    uncertainLinks,
    duplicateGroups,
    siblingBookReport,
    rulesEngineBaseline: {
      valid: rulesBaseline.valid,
      summary: rulesBaseline.summary,
      violations: rulesBaseline.violations,
    },
    rulesEngineOnDetected: {
      valid: rulesOnDetected.valid,
      evaluatedEdgesCount: detectedRegistry.edges.length,
      summary: rulesOnDetected.summary,
      violations: rulesOnDetected.violations,
      articleBudgets: rulesOnDetected.articleBudgets,
      disconnectedGroups: rulesOnDetected.graph.disconnectedGroups,
      emptyPublishedCategoryIds: rulesOnDetected.graph.emptyPublishedCategoryIds,
    },
    issues,
    detectedLinks,
  };
}
