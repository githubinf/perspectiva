import fs from 'node:fs';
import path from 'node:path';
import type { BlogArticle } from '../blog/types.ts';
import type { EditorialPreflightDecision, EditorialPreflightInput } from './types.ts';
import { runHtmlLinkAudit } from './htmlLinkAudit.ts';
import {
  assertCanProceedToDrafting,
  assertCanProceedToPublishPrep,
  assertCanPublish,
  buildInventorySnapshot,
  createInitialWorkflowState,
  executeEditorialPreflightForWorkflow,
  validateDraftArticlePackage,
  type EditorialWorkflowState,
} from './aiStudioAdapter.ts';

interface CliArgs {
  command: string;
  inputPath?: string;
  outputPath?: string;
  action?: string;
  preflightDecision?: EditorialPreflightDecision;
  withAudit: boolean;
  strict: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  const [command = 'help', ...rest] = argv;
  const parsed: CliArgs = {
    command,
    withAudit: false,
    strict: false,
  };

  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (token === '--input' && rest[i + 1]) {
      parsed.inputPath = rest[i + 1];
      i += 1;
    } else if (token === '--output' && rest[i + 1]) {
      parsed.outputPath = rest[i + 1];
      i += 1;
    } else if (token === '--action' && rest[i + 1]) {
      parsed.action = rest[i + 1];
      i += 1;
    } else if (token === '--decision' && rest[i + 1]) {
      parsed.preflightDecision = rest[i + 1] as EditorialPreflightDecision;
      i += 1;
    } else if (token === '--with-audit') {
      parsed.withAudit = true;
    } else if (token === '--strict') {
      parsed.strict = true;
    } else {
      throw new Error(`Argumento no reconocido o incompleto: "${token}". Ejecuta "help" para ver el uso.`);
    }
  }

  return parsed;
}

function readJsonInput<T>(inputPath?: string): T {
  let raw = '';
  if (inputPath) {
    const resolved = path.resolve(process.cwd(), inputPath);
    if (!fs.existsSync(resolved)) {
      throw new Error(`No se encontró el archivo de entrada: "${inputPath}".`);
    }
    raw = fs.readFileSync(resolved, 'utf8');
  } else if (!process.stdin.isTTY) {
    raw = fs.readFileSync(0, 'utf8');
  } else {
    throw new Error('Debes indicar --input <archivo.json> o pasar JSON por stdin.');
  }

  if (!raw.trim()) {
    throw new Error('La entrada JSON está vacía.');
  }
  return JSON.parse(raw) as T;
}

function emitOutput(data: unknown, outputPath?: string): void {
  const json = JSON.stringify(data, null, 2);
  if (outputPath) {
    const resolved = path.resolve(process.cwd(), outputPath);
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
    fs.writeFileSync(resolved, `${json}\n`, 'utf8');
    console.log(`Salida escrita en: ${outputPath}`);
  } else {
    console.log(json);
  }
}

function printHelp(): void {
  console.log(`FG Perspectiva — CLI del Flujo Editorial Controlado (Etapa 3G)

Uso:
  npx tsx internal-links/editorialWorkflowCli.ts <comando> [opciones]

Comandos:
  snapshot     Genera un snapshot JSON vivo del inventario (3A), registro (3B),
               reglas base (3C) y resumen 3D si existe.
  preflight    Ejecuta el Editorial Preflight real (3E) a partir de una propuesta JSON.
  validate     Valida un artículo BlogArticle JSON con blog/validation.ts + 3F + 3C.
  gate         Comprueba una compuerta de aprobación humana sobre un workflowState JSON.
  help         Muestra esta ayuda.

Opciones:
  --input <archivo.json>   Archivo JSON de entrada (o stdin).
  --output <archivo.json>  Escribe la salida JSON en el archivo indicado.
  --with-audit             Ejecuta runHtmlLinkAudit() en modo solo lectura sobre dist/.
  --action <accion>        Para "gate": draft | prepare-publish | publish.
  --decision <estado>      Para "gate --action draft": decisión del Preflight 3E.
  --strict                 Devuelve código de salida 1 si la validación tiene errores.
`);
}

function main(): void {
  const args = parseArgs(process.argv.slice(2));

  if (args.command === 'help' || args.command === '--help' || args.command === '-h') {
    printHelp();
    return;
  }

  if (args.command === 'snapshot') {
    const audit3D = args.withAudit ? runHtmlLinkAudit() : undefined;
    const snapshot = buildInventorySnapshot({ audit3D });
    emitOutput(snapshot, args.outputPath);
    return;
  }

  if (args.command === 'preflight') {
    const payload = readJsonInput<
      EditorialPreflightInput | { input: EditorialPreflightInput; workflowState?: EditorialWorkflowState }
    >(args.inputPath);
    const input = 'input' in payload ? payload.input : payload;
    const workflowState = 'input' in payload ? payload.workflowState : undefined;
    const audit3D = args.withAudit ? runHtmlLinkAudit() : undefined;
    const pkg = executeEditorialPreflightForWorkflow(input, {
      audit3D,
      workflowState,
    });
    emitOutput(pkg, args.outputPath);
    if (args.strict && pkg.preflightReport.decision !== 'ready_for_editorial_approval') {
      process.exitCode = 1;
    }
    return;
  }

  if (args.command === 'validate') {
    const payload = readJsonInput<
      | BlogArticle
      | {
          article: BlogArticle;
          workflowState?: EditorialWorkflowState;
          publishContext?: {
            confirmedByHuman: boolean;
            publishedAt: string;
            reviewedBy?: string;
          };
        }
    >(args.inputPath);

    const article = 'article' in payload ? payload.article : payload;
    const workflowState = 'article' in payload ? payload.workflowState : undefined;
    const publishContext = 'article' in payload ? payload.publishContext : undefined;

    const report = validateDraftArticlePackage(article, {
      workflowState,
      publishContext,
    });
    emitOutput(report, args.outputPath);
    if (args.strict && !report.overallValidForDraftReview) {
      process.exitCode = 1;
    }
    return;
  }

  if (args.command === 'gate') {
    const payload = readJsonInput<
      EditorialWorkflowState | { workflowState: EditorialWorkflowState; article?: BlogArticle }
    >(args.inputPath);
    const workflowState =
      'workflowState' in payload ? payload.workflowState : (payload ?? createInitialWorkflowState());
    const article = 'workflowState' in payload ? payload.article : undefined;

    const action = args.action ?? 'draft';
    let result;
    if (action === 'draft') {
      result = assertCanProceedToDrafting(workflowState, args.preflightDecision);
    } else if (action === 'prepare-publish') {
      result = assertCanProceedToPublishPrep(workflowState);
    } else if (action === 'publish') {
      result = assertCanPublish(workflowState, article);
    } else {
      throw new Error(`Acción desconocida para "gate": "${action}". Usa draft | prepare-publish | publish.`);
    }

    emitOutput(result, args.outputPath);
    if (!result.allowed) {
      process.exitCode = 2;
    }
    return;
  }

  throw new Error(`Comando desconocido: "${args.command}". Ejecuta "help" para ver los comandos disponibles.`);
}

try {
  main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[Etapa 3G CLI ERROR] ${message}`);
  process.exitCode = 1;
}
