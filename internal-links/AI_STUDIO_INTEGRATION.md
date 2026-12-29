# Integración Operativa con Google AI Studio — FG Perspectiva (Etapa 3G)

## 1. Propósito y principio rector

Esta documentación define cómo **Google AI Studio** se integra operativamente con el sistema de enlazado interno de **FG Perspectiva** construido en las etapas **3A–3F**, sin añadir dependencias, servidores, bases de datos, APIs externas ni costes adicionales.

El principio rector es estricto: **Google AI Studio no actúa como un generador libre que inventa URLs o recomienda enlaces por intuición**. Todo análisis editorial debe apoyarse en los datos reales del repositorio consultados mediante los módulos TypeScript locales y su adaptador CLI reproducible (`internal-links/editorialWorkflowCli.ts`).

---

## 2. Mapa real de módulos integrados (3A–3G)

Todos los componentes viven dentro de `/internal-links/` (junto con los tipos y validadores del blog ya existentes en `/blog/`):

| Etapa | Archivo real | Función principal reutilizada | Qué aporta al flujo |
| --- | --- | --- | --- |
| **3A** | `internal-links/siteInventory.ts` | `buildSiteInventory()`, `normalizeInventoryPath()`, `getInventoryNodeByPath()` | Inventario vivo de páginas reales (`57` nodos: `49` `published`, `6` `draft`, `2` `special`), elegibilidad editorial, 6 categorías editoriales, 6 rutas comerciales, 23 libros y páginas institucionales/legales/utilidad. |
| **3B** | `internal-links/linkRegistry.ts` | `buildLinkRegistry()` | Registro centralizado de relaciones declaradas (`15` `globalNav`, `52` edges `declared`, `0` `proposed`, `0` `approved`, `0` `archived`) y fuentes pendientes (`pendingDataSources`). |
| **3C** | `internal-links/linkRulesEngine.ts` | `evaluateLinkRules()`, `evaluateArticleEditorialBudget()`, `isEligibleEditorialTarget()`, `isGenericOrEmptyAnchor()`, `checkRelationCompatibility()` | Política única (`INTERNAL_LINKING_POLICY`): tope compartido de **4 destinos editoriales únicos** por artículo, firma de autoría estructural exenta (`/sobre-fg-perspectiva/`), `/mapa-del-sitio/` y categorías vacías solo estructurales. |
| **3D** | `internal-links/htmlLinkAudit.ts` + `audit-summary.json` | `runHtmlLinkAudit()` | Auditoría real en modo solo lectura sobre `dist/*.html` (`50` archivos HTML prerenderizados). Mantiene los enlaces detectados en estado `detected` (incluidos `sibling_book` y `author_reference` con URL absoluta actual). Nunca promueve automáticamente a `approved`. |
| **3E** | `internal-links/editorialPreflight.ts` | `runEditorialPreflight(input, context?)`, `getPublishedBlogArticlesForPreflight()` | Evaluación previa determinista: completitud, intención de búsqueda, categoría editorial recomendada (independiente de rutas comerciales), rol (`pillar` / `complementary` / `supporting`), solapamiento preventivo sin Search Console, enlaces salientes (≤ 4) y enlaces entrantes potenciales (`status: 'proposed'`). |
| **3F** | `internal-links/inlineLinksValidator.ts` + `blog/types.ts` + `blog/validation.ts` | `validateArticleInlineLinks()`, `extractInlineLinksFromArticle()`, `extractCombinedEditorialLinksForArticle()`, `validateBlogArticle()`, `canPublishArticle()` | Soporte seguro y retrocompatible de enlaces contextuales inline (`BlogInlineSegment`) en bloques `paragraph`, validación XSS (`isSafeInternalInlineHref`) y comprobación de presupuesto compartido entre cuerpo y `relatedArticleSlugs`. |
| **3G** | `internal-links/aiStudioAdapter.ts` + `internal-links/editorialWorkflowCli.ts` | `buildInventorySnapshot()`, `executeEditorialPreflightForWorkflow()`, `validateDraftArticlePackage()`, `assertCanProceedToDrafting()`, `assertCanProceedToPublishPrep()`, `assertCanPublish()` | Capa operativa que consulta en vivo 3A–3F, separa datos verificados de propuestas editoriales e impone **tres aprobaciones humanas independientes**. |

---

## 3. Cómo consulta Google AI Studio los datos reales del proyecto

### Realidad técnica de ejecución

En una conversación estándar de Google AI Studio pueden darse dos entornos:

1. **Entorno con acceso al proyecto / terminal local (recomendado, p. ej. AI Studio Build o desarrollo local):** AI Studio o la persona editora ejecutan directamente el CLI local con `npx tsx`:
   - `npx tsx internal-links/editorialWorkflowCli.ts snapshot`
   - `npx tsx internal-links/editorialWorkflowCli.ts preflight --input propuesta.json`
   - `npx tsx internal-links/editorialWorkflowCli.ts validate --input articulo.json`
   - `npx tsx internal-links/editorialWorkflowCli.ts gate --input workflow.json --action <draft|prepare-publish|publish>`
2. **Entorno sin ejecución de código en tiempo real (chat puro):** AI Studio **no puede fingir** que ejecutó `runEditorialPreflight()` ni inventar el resultado del inventario. En ese caso debe:
   - Solicitar al usuario la salida JSON del comando `snapshot` (y/o el archivo `preflight` devuelto por `npx tsx internal-links/editorialWorkflowCli.ts preflight --input propuesta.json`).
   - Trabajar **exclusivamente** sobre los nodos, URLs y diagnósticos presentes en ese JSON real.
   - Señalar explícitamente qué paso técnico queda pendiente de ejecución local por parte de la persona editora antes de aprobar.

### Qué contiene cada salida real del CLI

- **`snapshot` (`InventorySnapshot`):**
  - Las `6` categorías editoriales independientes (`BLOG_CATEGORIES`) con conteo real de artículos `published` y `draft`.
  - Artículos separados por estado (`published`, `draft`, `inReview`, `archived`).
  - Las `6` rutas comerciales (`commercial_hub`) y los `23` libros (`book`).
  - Páginas principales e institucionales (`home`, `library`, `systems`, `blog_hub`, `institutional`).
  - Lista explícita de rutas **no elegibles** para recomendación editorial (`draft`, `legal`, `utility`, `special`, categorías vacías `noindex, follow`).
  - Resumen de 3B (`globalNavCount`, `declaredEdgesCount`, `proposedEdgesCount`, `approvedEdgesCount`, `archivedEdgesCount`, `pendingDataSources`).
  - Política activa 3C (`INTERNAL_LINKING_POLICY`) y estado base de reglas (`rulesBaselineSummary`).
  - Digest de 3D (`audit3DDigest`) leído de `internal-links/audit-summary.json` si existe (o generado en vivo en solo lectura con `--with-audit`).
- **`preflight` (`WorkflowPreflightPackage`):**
  - `verifiedInventoryFacts`: datos estrictamente comprobados contra 3A–3C (+ digest 3D).
  - `preflightReport`: salida literal sin alterar de `runEditorialPreflight()` (Etapa 3E).
  - `classificationNotice`: enumera qué campos son datos verificados del repositorio y qué campos son propuestas editoriales pendientes de criterio humano.
  - `workflowGateStatus`: estado de la Compuerta 1 (`allowed: false` mientras no exista `preflightApproval`).
- **`validate` (`DraftArticleValidationReport`):**
  - `editorialValidation`: resultado de `validateBlogArticle()`.
  - `inlineLinksValidation`: resultado de `validateArticleInlineLinks()` (incluye presupuesto compartido de `4` destinos únicos calculado por 3C).
  - `structureChecks`: recuento de H2/H3, párrafos, enlaces inline, palabras estimadas y avisos (H3 antes de H2, ausencia de H2, `author.url` absoluta en vez de relativa).
  - `publishReadiness`: comprobación opcional vía `canPublishArticle()` (exige `confirmedByHuman: true`, `status: 'in_review'` o `'published'`, `publishedAt` ISO válido y `reviewedBy` para artículos `aiAssisted: true`).
  - Garantías fijas: `articleAutoModified: false`, `autoPublished: false`.

---

## 4. Separación obligatoria: datos verificados vs. propuestas editoriales

AI Studio debe etiquetar claramente en cada respuesta:

1. **Datos verificados del repositorio:** rutas existentes, estados `published`/`draft`/`in_review`/`archived`, conteos por categoría, violaciones devueltas por `validateBlogArticle()` o `validateArticleInlineLinks()`, presupuesto numérico calculado por `evaluateArticleEditorialBudget()` y estado de `audit-summary.json`.
2. **Propuestas editoriales (pendientes de revisión humana):** elección de ángulo, recomendación de categoría cuando es ambigua, clasificación `pillar`/`complementary`/`supporting`, anchors naturales sugeridos, oportunidades temáticas y enlaces entrantes potenciales (`status: 'proposed'`).
3. **Datos NO disponibles (prohibido inventarlos):**
   - Datos de **Google Search Console** (impresiones, clics, posición media, canibalización confirmada por tráfico).
   - **Volumen de búsqueda**, dificultad de palabras clave o tendencias externas.
   - URLs futuras no creadas en el inventario 3A.

---

## 5. Las tres aprobaciones humanas obligatorias e independientes

El sistema bloquea técnicamente cualquier salto mediante `EditorialWorkflowState` y las tres compuertas en `aiStudioAdapter.ts`:

| Compuerta | Función verificadora | Qué exige | Qué bloquea si falta |
| --- | --- | --- | --- |
| **1. Editorial Preflight** | `assertCanProceedToDrafting()` | `preflightApproval.approved === true` (con `approvedBy` y `approvedAt` ISO) + decisión 3E no bloqueada | Inicio de la redacción del artículo |
| **2. Artículo terminado** | `assertCanProceedToPublishPrep()` | Aprobación 1 + `draftApproval.approved === true` + validación técnica válida (`blog/validation.ts`, 3F, estructura) | Preparación para publicación / paso a `in_review` listo |
| **3. Publicación expresa** | `assertCanPublish()` + `canPublishArticle()` | Aprobaciones 1 y 2 + `publishAuthorization.approved === true` + requisitos de `canPublishArticle()` | Transición a `status: 'published'` |

Adicionalmente, si se registra una nueva `preflightApproval`, el adaptador reinicia automáticamente `draftApproval` y `publishAuthorization` a `false` para impedir que una aprobación antigua arrastre un borrador modificado.

---

## 6. Reglas innegociables sobre enlaces y estados

- **Presupuesto editorial compartido:** máximo **4 destinos editoriales únicos** por artículo, sumando enlaces inline (`editorial_contextual`, `commercial_bridge`) en el cuerpo y `relatedArticleSlugs`.
- **Exención estructural:** la firma de autoría (`/sobre-fg-perspectiva/`, relativa en artículos nuevos), breadcrumbs, navegación global y `/mapa-del-sitio/` no consumen presupuesto editorial.
- **Destinos prohibidos en artículos nuevos:** `draft`, `in_review`, `archived`, rutas inexistentes, autoenlaces, `legal`, `utility`, `special` y categorías editoriales vacías (`noindex, follow`).
- **Enlaces entrantes:** solo se proponen con `status: 'proposed'`. Nunca se modifica un artículo existente sin autorización editorial independiente.
- **Estados separados:** `declared`, `detected`, `proposed` y `approved` jamás se mezclan ni se promocionan automáticamente.
- **Sin duplicaciones:** no repetir una misma URL destino dentro del cuerpo ni entre el cuerpo y `relatedArticleSlugs`.
- **Seguridad:** todos los enlaces inline usan `BlogInlineInternalLinkSegment` con rutas relativas `/.../` que superen `isSafeInternalInlineHref()`. Prohibido usar HTML crudo o `dangerouslySetInnerHTML`.

---

## 7. Compatibilidad y estado conocido de datos pendientes

- **Artículos existentes (`4` publicados + `6` borradores piloto):** no se modifican automáticamente en la Etapa 3G. Los `4` publicados conservan actualmente `author.url` absoluta (`https://fgperspectiva.vercel.app/sobre-fg-perspectiva/`); los artículos **nuevos** deben usar la ruta relativa `/sobre-fg-perspectiva/`.
- **`linkRegistry.ts` (`pendingDataSources`):** mantiene una nota informativa heredada de 3B sobre `editorial_contextual` en 3F. No se altera en 3G para respetar el límite de no modificar 3B sin necesidad.
- **Libros hermanos (`sibling_book`):** viven en las vistas individuales de los 23 libros y se contrastan como `detected` en 3D.
- **Coste y arquitectura:** `100 %` local, determinista, sin nuevas dependencias en `package.json`, sin llamadas a APIs de pago ni servicios externos.
