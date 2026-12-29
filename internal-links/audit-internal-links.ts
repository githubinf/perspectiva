import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runHtmlLinkAudit } from './htmlLinkAudit.ts';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(SCRIPT_DIR, '..');
const OUTPUT_JSON_PATH = path.join(SCRIPT_DIR, 'audit-report.json');
const OUTPUT_SUMMARY_PATH = path.join(SCRIPT_DIR, 'audit-summary.json');

/**
 * Script ejecutable de la Etapa 3D — HTML Link Audit.
 *
 * Uso:
 *   npx tsx internal-links/audit-internal-links.ts
 *
 * Garantías:
 * - Solo lee dist/*.html (nunca modifica dist/ ni el sitio público).
 * - Solo escribe reportes dentro de /internal-links/.
 * - Salida determinista y reproducible (sin marcas temporales variables ni rutas absolutas de máquina).
 * - Coste cero, sin dependencias externas ni proveedores de IA.
 */
function main() {
  const result = runHtmlLinkAudit({
    projectRoot: PROJECT_ROOT,
    distDirRelative: 'dist',
  });

  if (!result.distUnchanged) {
    throw new Error(
      'ERROR DE INTEGRIDAD: La instantánea SHA-256 de dist/ cambió durante la auditoría.'
    );
  }

  // Reporte completo determinista (incluye cada enlace detectado)
  fs.writeFileSync(OUTPUT_JSON_PATH, `${JSON.stringify(result, null, 2)}\n`, 'utf-8');

  // Resumen compacto determinista (sin el array masivo detectedLinks)
  const { detectedLinks: _omitted, ...summaryReport } = result;
  fs.writeFileSync(OUTPUT_SUMMARY_PATH, `${JSON.stringify(summaryReport, null, 2)}\n`, 'utf-8');

  const s = result.summary;
  console.log('================================================================');
  console.log('ETAPA 3D — HTML LINK AUDIT (FG PERSPECTIVA)');
  console.log('================================================================');
  console.log(`Archivos HTML inspeccionados:     ${s.htmlFilesInspected}`);
  console.log(`Nodos en inventario con HTML:     ${s.inventoryNodesWithHtml} / ${s.inventoryNodesTotal}`);
  console.log(`Ocurrencias internas totales:     ${s.totalInternalLinkOccurrences}`);
  console.log(`  - Header:                       ${s.headerInternalOccurrences}`);
  console.log(`  - Footer:                       ${s.footerInternalOccurrences}`);
  console.log(`  - Main:                         ${s.mainInternalOccurrences}`);
  console.log(`  - Fuera de layout:              ${s.outsideLayoutInternalOccurrences}`);
  console.log(`Excluidos (externos/#frag/mail):  ext=${s.excludedLinks.external}, frag=${s.excludedLinks.fragmentOnly}, mailto/tel=${s.excludedLinks.mailtoOrTel}, otros=${s.excludedLinks.otherNonNavigable}`);
  console.log('----------------------------------------------------------------');
  console.log('Declaradas vs HTML (3B):');
  console.log(`  - Edges declarados encontrados: ${s.declaredEdgesFound} / ${s.declaredEdgesTotal} (no encontrados: ${s.declaredEdgesNotFound})`);
  console.log(`  - GlobalNav encontrados:        ${s.declaredGlobalNavFound} / ${s.declaredGlobalNavTotal} (no encontrados: ${s.declaredGlobalNavNotFound})`);
  console.log(`  - Pares <main> no declarados:   ${s.foundNotDeclaredMainPairs}`);
  console.log(`  - Destinos rotos:               ${s.brokenTargetsCount}`);
  console.log(`  - Enlaces inciertos:            ${s.uncertainLinksCount}`);
  console.log(`  - Enlaces internos absolutos:   ${s.absoluteInternalLinksCount}`);
  console.log(`  - Sin barra final:              ${s.nonTrailingSlashInternalLinksCount}`);
  console.log('----------------------------------------------------------------');
  console.log('Fichas de libros (sibling_book):');
  console.log(`  - Inspeccionadas:               ${result.siblingBookReport.inspectedBookPages} / ${result.siblingBookReport.totalBookPages}`);
  console.log(`  - Ocurrencias sibling_book:     ${result.siblingBookReport.totalSiblingBookOccurrences}`);
  console.log(`  - Pares únicos:                 ${result.siblingBookReport.uniqueSiblingBookPairs} (misma cat=${result.siblingBookReport.sameCategoryPairs}, cruzada=${result.siblingBookReport.crossCategoryPairs})`);
  console.log(`  - Libros con salientes:         ${result.siblingBookReport.booksWithOutgoingSiblingLinks} / ${result.siblingBookReport.totalBookPages}`);
  console.log('----------------------------------------------------------------');
  console.log('Por tipo de relación:', s.byRelationType);
  console.log('Por ubicación:', s.byPlacement);
  console.log('Por estado de contraste:', s.byMatchStatus);
  console.log('Por severidad:', s.bySeverity);
  console.log('----------------------------------------------------------------');
  console.log(`Rules Engine 3C (baseline 3B):    valid=${result.rulesEngineBaseline.valid}`, result.rulesEngineBaseline.summary);
  console.log(`Rules Engine 3C (detectados):     valid=${result.rulesEngineOnDetected.valid}, edges=${result.rulesEngineOnDetected.evaluatedEdgesCount}`, result.rulesEngineOnDetected.summary);
  console.log(`Separación de estados:            declared=${s.statusSeparation.declaredCount}, detected=${s.statusSeparation.detectedCount}, approved=${s.statusSeparation.approvedCount}, autoPromoted=${s.statusSeparation.autoPromotedToApproved}`);
  console.log(`Integridad dist/ intacta:         ${result.distUnchanged} (sha256=${result.integrityAfter.combinedSha256.slice(0, 16)}...)`);
  console.log('Reportes escritos en:             internal-links/audit-report.json y internal-links/audit-summary.json');

  if (s.brokenTargetsCount > 0) {
    process.exitCode = 1;
  }
}

const isDirectExecution =
  process.argv[1] &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isDirectExecution) {
  main();
}
