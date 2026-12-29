# Procedimiento Operativo Editorial — FG Perspectiva (Etapa 3G)

Guía paso a paso para crear, validar y publicar un nuevo artículo del blog utilizando **Google AI Studio** integrado con el sistema de enlazado interno **3A–3G**, sin costes adicionales ni modificaciones no autorizadas.

---

## Requisitos previos

- Entorno local con Node.js y el repositorio de FG Perspectiva.
- No se requiere instalar nuevas dependencias (`tsx` ya se utiliza con las herramientas del proyecto).
- No se necesitan claves de API de pago ni servicios externos.
- El archivo `internal-links/PROMPT_MAESTRO_EDITORIAL.md` listo para pegar en Google AI Studio.

---

## Flujo completo por artículo

### Paso 1. Obtener el inventario vivo real

Ejecuta localmente (solo lectura, no modifica `dist/` ni artículos):

```bash
npx tsx internal-links/editorialWorkflowCli.ts snapshot --output /tmp/fgp-snapshot.json
```

Si quieres incluir una auditoría HTML fresca de `dist/*.html` en el mismo paso:

```bash
npx tsx internal-links/editorialWorkflowCli.ts snapshot --with-audit --output /tmp/fgp-snapshot.json
```

> Si trabajas en AI Studio sin terminal integrada, adjunta o pega el JSON de `/tmp/fgp-snapshot.json` en la conversación.

---

### Paso 2. Preparar la propuesta inicial (Fase A)

Crea un archivo temporal de propuesta (`propuesta.json`) con los campos reales de `EditorialPreflightInput`:

```json
{
  "provisionalTitle": "Cómo estructurar una newsletter editorial para retener lectores",
  "topicDescription": "Guía práctica para diseñar el formato, la frecuencia y el vínculo de una newsletter propia con los artículos del blog.",
  "editorialCategory": "marketing-y-desarrollo-de-audiencias",
  "primaryKeyword": "newsletter editorial",
  "secondaryKeywords": ["email marketing", "retención de audiencia", "medios propios"],
  "searchIntent": "informational",
  "articleObjective": "Explicar cómo lanzar una newsletter sencilla conectada al activo propio del blog sin depender solo de algoritmos sociales.",
  "proposedContentType": "guide"
}
```

---

### Paso 3. Ejecutar el Editorial Preflight real (Fase B)

```bash
npx tsx internal-links/editorialWorkflowCli.ts preflight --input propuesta.json --output /tmp/fgp-preflight.json
```

Revisa en la salida JSON:
- `verifiedInventoryFacts`: conteos y fechas reales del repositorio.
- `preflightReport.decision`:
  - `ready_for_editorial_approval`: puede presentarse para Aprobación Humana 1.
  - `insufficient_information`: completa los campos en `missingFields` y repite el comando.
  - `possible_overlap`: decide si reformular el enfoque, ampliar el artículo existente o justificar diferenciación.
  - `needs_revision`: ajusta intención, categoría o candidatos rechazados y vuelve a ejecutar.
- `preflightReport.outboundLinks`: comprueba que no supera `4` destinos únicos y revisa `rejectedCandidates`.
- `preflightReport.inboundLinks`: son únicamente propuestas (`status: "proposed"`).

#### Compuerta de Aprobación Humana 1 (obligatoria antes de redactar)

Crea o actualiza un archivo de estado `workflow.json` con `preflightApproval` solo **después** de revisar y aprobar el informe:

```json
{
  "schemaVersion": "1.0",
  "proposalTitle": "Cómo estructurar una newsletter editorial para retener lectores",
  "preflightApproval": {
    "approved": true,
    "approvedBy": "Editor FG Perspectiva",
    "approvedAt": "2026-12-29T12:00:00Z",
    "notes": "Categoría y plan de enlaces salientes aprobados."
  },
  "draftApproval": { "approved": false, "approvedBy": null, "approvedAt": null, "notes": null },
  "publishAuthorization": { "approved": false, "approvedBy": null, "approvedAt": null, "notes": null }
}
```

Comprueba la compuerta:

```bash
npx tsx internal-links/editorialWorkflowCli.ts gate --input workflow.json --action draft --decision ready_for_editorial_approval
```

- Código de salida `0`: autorizado a iniciar la redacción.
- Código de salida `2`: **bloqueado** (no redactar todavía).

---

### Paso 4. Redactar el borrador en Google AI Studio (Fase C)

- Entrega a AI Studio el `PROMPT_MAESTRO_EDITORIAL.md`, el resultado real de `fgp-preflight.json` y tu confirmación expresa de **Aprobación Humana 1**.
- El borrador debe permanecer siempre con:
  - `status: "draft"`
  - `publishedAt: null`
  - `aiAssisted: true`
  - `author.url: "/sobre-fg-perspectiva/"` (ruta relativa)
- Si incluye enlaces contextuales en párrafos, usa `segments` (`BlogInlineSegment`) con `text` plano equivalente para retrocompatibilidad.

---

### Paso 5. Validar técnicamente el borrador (Fase D)

Guarda el JSON del borrador redactado en `borrador.json` (o un objeto `{ "article": ..., "workflowState": ... }`) y ejecuta:

```bash
npx tsx internal-links/editorialWorkflowCli.ts validate --input borrador.json --strict --output /tmp/fgp-validate.json
```

Verifica en el informe:
- `editorialValidation.valid === true`
- `inlineLinksValidation.valid === true`
- `inlineLinksValidation.budget.exceedsLimit === false` (máximo `4` destinos únicos sumando cuerpo + `relatedArticleSlugs`; la firma de autoría no consume cupo)
- `inlineLinksValidation.issues` sin errores de destino `draft`, inexistente, duplicado, autoenlace o anchor genérico
- `structureChecks.issues` revisado (encabezados H2/H3, `author.url` relativa)
- `articleAutoModified === false` y `autoPublished === false`

#### Compuerta de Aprobación Humana 2 (obligatoria antes de preparar publicación)

Solo tras leer y aprobar editorialmente el artículo terminado, registra `draftApproval.approved = true` (con `approvedBy` y `approvedAt`) en `workflow.json` y comprueba:

```bash
npx tsx internal-links/editorialWorkflowCli.ts gate --input workflow.json --action prepare-publish
```

---

### Paso 6. Preparar publicación (Fase E) y autorizar explícitamente (Compuerta 3)

1. Crea el archivo del artículo nuevo en `blog/articles/<categoria>/<id>.ts` e incorpóralo en `blog/articles/index.ts` inicialmente en `status: "in_review"` y `publishedAt: null`.
2. Decide si apruebas expresamente la publicación. Si sí, registra `publishAuthorization.approved = true` en `workflow.json` con fecha ISO y comprueba:

```bash
npx tsx internal-links/editorialWorkflowCli.ts gate --input workflow.json --action publish
```

3. Solo tras superar la Compuerta 3 y `canPublishArticle()`, la persona editora cambia manualmente `status: "published"`, `publishedAt`, `reviewedBy` y `reviewedAt`.
4. Si deseas aplicar alguno de los **enlaces entrantes** propuestos (`status: "proposed"`) desde artículos antiguos, trátalo como un **cambio editorial separado** y vuelve a validar ese artículo modificado con el paso 5.

---

### Paso 7. Verificación posterior a la publicación (Fase F)

Tras publicar un artículo nuevo o modificar un enlace aprobado:

1. Reconstruir el sitio y los HTML prerenderizados:
   ```bash
   npm run build
   ```
2. Ejecutar la auditoría HTML en solo lectura:
   ```bash
   npx tsx internal-links/audit-internal-links.ts
   ```
3. Ejecutar las suites de regresión de enlazado interno:
   ```bash
   npx tsx internal-links/validate-3f.ts
   npx tsx internal-links/validate-3d-3e.ts
   npx tsx internal-links/validate-3g.ts
   ```
4. Confirmar que `critical_error: 0`, `distUnchanged: true` y que el presupuesto de 4 destinos se cumple en todos los artículos.

---

## Mantenimiento periódico

- Tras añadir nuevos libros, categorías o artículos publicados, vuelve a ejecutar `snapshot` antes de planificar la siguiente tanda editorial (no reutilices snapshots antiguos).
- Mantén separados los archivos temporales (`/tmp/fgp-*.json`) del código fuente del repositorio.
- No modifiques `internal-links/siteInventory.ts`, `linkRegistry.ts` ni `linkRulesEngine.ts` durante el trabajo editorial diario; resérvalo para revisiones técnicas autorizadas.
