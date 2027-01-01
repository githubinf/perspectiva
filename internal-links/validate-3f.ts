import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { RouterProvider } from '../router.tsx';
import BlogArticleBody from '../components/blog/BlogArticleBody.tsx';
import { BLOG_ARTICLE_LOADERS } from '../blog/articles/index.ts';
import { validateBlogArticle } from '../blog/validation.ts';
import { getParagraphPlainText, type BlogArticle, type BlogContentBlock } from '../blog/types.ts';
import { buildSiteInventory } from './siteInventory.ts';
import { buildLinkRegistry } from './linkRegistry.ts';
import { validateArticleInlineLinks } from './inlineLinksValidator.ts';
import { runHtmlLinkAudit } from './htmlLinkAudit.ts';
import { runEditorialPreflight } from './editorialPreflight.ts';
import type { SiteInventoryResult } from './types.ts';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

function renderBlocks(blocks: BlogContentBlock[], initialPath = '/blog/articulo/test-inline/'): string {
  return renderToStaticMarkup(
    React.createElement(
      RouterProvider,
      { initialPath },
      React.createElement(BlogArticleBody, { blocks })
    )
  );
}

function makeBaseArticle(overrides: Partial<BlogArticle> = {}): BlogArticle {
  return {
    id: 'test-art-3f',
    slug: 'test-inline-3f',
    path: '/blog/articulo/test-inline-3f/',
    categoryId: 'cat-estrategia-arquitectura-digital',
    categorySlug: 'estrategia-y-arquitectura-digital',
    title: 'Artículo de prueba para enlaces inline',
    excerpt: 'Extracto de prueba para validar la Etapa 3F.',
    author: {
      id: 'francisco-gonzalez',
      name: 'Francisco González',
      role: 'Editor y autor en FG Perspectiva',
      url: '/sobre-fg-perspectiva/',
    },
    status: 'draft',
    createdAt: '2026-12-29T00:00:00Z',
    updatedAt: '2026-12-29T00:00:00Z',
    publishedAt: null,
    readingTimeMinutes: 4,
    tags: ['arquitectura digital'],
    featured: false,
    relatedArticleSlugs: [],
    seo: {
      title: 'Prueba inline | FG Perspectiva',
      description: 'Descripción de prueba para validar enlaces contextuales inline.',
    },
    content: [{ type: 'paragraph', text: 'Texto base de prueba.' }],
    ...overrides,
  };
}

async function main() {
  const inventory = buildSiteInventory();
  const registry = buildLinkRegistry(inventory);
  const results: Array<{ id: string; passed: boolean; detail: string }> = [];

  const check = async (id: string, fn: () => string | Promise<string>) => {
    try {
      const detail = await fn();
      results.push({ id, passed: true, detail });
      console.log(`PASS ${id}: ${detail}`);
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      results.push({ id, passed: false, detail });
      console.error(`FAIL ${id}: ${detail}`);
    }
  };

  // 1. Párrafo antiguo sin enlaces
  await check('3F-01: Párrafo antiguo sin enlaces', () => {
    const blocks: BlogContentBlock[] = [
      { type: 'paragraph', text: 'Un párrafo editorial clásico sin ningún enlace contextual.' },
    ];
    const html = renderBlocks(blocks);
    assert.equal(html.includes('<a '), false);
    assert.ok(html.includes('Un párrafo editorial clásico sin ningún enlace contextual.'));
    assert.equal(getParagraphPlainText(blocks[0] as Extract<BlogContentBlock, { type: 'paragraph' }>), 'Un párrafo editorial clásico sin ningún enlace contextual.');
    return 'Renderizado idéntico sin etiquetas <a>';
  });

  // 2. Párrafo con un enlace contextual
  await check('3F-02: Párrafo con un enlace contextual', () => {
    const blocks: BlogContentBlock[] = [
      {
        type: 'paragraph',
        text: 'Antes de elegir herramientas, revisa cómo diseñar un proyecto digital desde cero.',
        segments: [
          { type: 'text', text: 'Antes de elegir herramientas, revisa ' },
          {
            type: 'link',
            id: 'lnk-1',
            anchorText: 'cómo diseñar un proyecto digital desde cero',
            targetPath: '/blog/articulo/como-disenar-un-proyecto-digital-desde-cero/',
            ariaLabel: 'Guía sobre cómo diseñar un proyecto digital desde cero',
          },
          { type: 'text', text: '.' },
        ],
      },
    ];
    const html = renderBlocks(blocks);
    assert.ok(html.includes('href="/blog/articulo/como-disenar-un-proyecto-digital-desde-cero/"'));
    assert.ok(html.includes('aria-label="Guía sobre cómo diseñar un proyecto digital desde cero"'));
    assert.ok(html.includes('focus-visible:ring-2'));
    assert.ok(html.includes('data-inline-link-id="lnk-1"'));
    const validation = validateArticleInlineLinks(makeBaseArticle({ content: blocks }), { inventory, registry });
    assert.equal(validation.valid, true);
    assert.equal(validation.budget.uniqueEditorialTargetIds.length, 1);
    return 'Enlace semántico, accesible y válido (1/4 del presupuesto)';
  });

  // 3. Párrafo con varios fragmentos enlazados (orden y contenido exactos)
  await check('3F-03: Párrafo con varios fragmentos enlazados', () => {
    const blocks: BlogContentBlock[] = [
      {
        type: 'paragraph',
        text: 'Primero define tu estrategia de contenidos y después estudia qué es el marketing digital para conectar con tu audiencia.',
        segments: [
          { type: 'text', text: 'Primero define tu ' },
          {
            type: 'link',
            id: 'lnk-a',
            anchorText: 'estrategia de contenidos',
            targetPath: '/blog/articulo/estrategia-de-contenidos-para-un-blog-desde-cero/',
          },
          { type: 'text', text: ' y después estudia ' },
          {
            type: 'link',
            id: 'lnk-b',
            anchorText: 'qué es el marketing digital',
            targetPath: '/blog/articulo/que-es-el-marketing-digital/',
          },
          { type: 'text', text: ' para conectar con tu audiencia.' },
        ],
      },
    ];
    const html = renderBlocks(blocks);
    const pos1 = html.indexOf('Primero define tu ');
    const pos2 = html.indexOf('estrategia de contenidos');
    const pos3 = html.indexOf(' y después estudia ');
    const pos4 = html.indexOf('qué es el marketing digital');
    const pos5 = html.indexOf(' para conectar con tu audiencia.');
    assert.ok(pos1 < pos2 && pos2 < pos3 && pos3 < pos4 && pos4 < pos5, 'Orden de lectura alterado');
    const plain = getParagraphPlainText(blocks[0] as Extract<BlogContentBlock, { type: 'paragraph' }>);
    assert.equal(plain, 'Primero define tu estrategia de contenidos y después estudia qué es el marketing digital para conectar con tu audiencia.');
    return 'Orden exacto preservado y texto plano íntegro';
  });

  // 4. Destino inexistente
  await check('3F-04: Destino inexistente rechazado', () => {
    const art = makeBaseArticle({
      content: [
        {
          type: 'paragraph',
          text: 'Consulta nuestra guía inexistente.',
          segments: [
            { type: 'text', text: 'Consulta nuestra ' },
            { type: 'link', id: 'lnk-miss', anchorText: 'guía inexistente', targetPath: '/blog/articulo/no-existe/' },
            { type: 'text', text: '.' },
          ],
        },
      ],
    });
    const res = validateArticleInlineLinks(art, { inventory, registry });
    assert.equal(res.valid, false);
    assert.ok(res.issues.some((i) => i.code === 'MISSING_INLINE_TARGET'));
    return 'Rechazado con MISSING_INLINE_TARGET';
  });

  // 5. Destino en borrador
  await check('3F-05: Destino en borrador rechazado', () => {
    const draftPath = '/blog/articulo/piloto-flujo-de-revision-humana-con-ia/';
    const cloned = inventory.nodes.map((n) =>
      n.path === draftPath
        ? { ...n, status: 'draft' as const, allowsEditorialRecommendation: false }
        : n
    );
    const draftInventory: SiteInventoryResult = {
      ...inventory,
      nodes: cloned,
      byId: Object.fromEntries(cloned.map((n) => [n.id, n])),
      byPath: Object.fromEntries(cloned.map((n) => [n.path, n])),
    };
    const art = makeBaseArticle({
      content: [
        {
          type: 'paragraph',
          text: 'Revisa el piloto de IA.',
          segments: [
            { type: 'text', text: 'Revisa el ' },
            {
              type: 'link',
              id: 'lnk-draft',
              anchorText: 'piloto de IA',
              targetPath: draftPath,
            },
            { type: 'text', text: '.' },
          ],
        },
      ],
    });
    const res = validateArticleInlineLinks(art, { inventory: draftInventory, registry });
    assert.equal(res.valid, false);
    assert.ok(res.issues.some((i) => i.code === 'DRAFT_INLINE_TARGET'));
    return 'Rechazado con DRAFT_INLINE_TARGET';
  });

  // 6. Destino archivado
  await check('3F-06: Destino archivado rechazado', () => {
    const archivedPath = '/blog/articulo/modelos-de-negocio-online/';
    const cloned = inventory.nodes.map((n) =>
      n.path === archivedPath
        ? { ...n, status: 'archived' as const, allowsEditorialRecommendation: false }
        : n
    );
    const archivedInventory: SiteInventoryResult = {
      ...inventory,
      nodes: cloned,
      byId: Object.fromEntries(cloned.map((n) => [n.id, n])),
      byPath: Object.fromEntries(cloned.map((n) => [n.path, n])),
    };
    const art = makeBaseArticle({
      content: [
        {
          type: 'paragraph',
          text: 'Revisa los modelos archivados.',
          segments: [
            { type: 'text', text: 'Revisa los ' },
            { type: 'link', id: 'lnk-arch', anchorText: 'modelos archivados', targetPath: archivedPath },
            { type: 'text', text: '.' },
          ],
        },
      ],
    });
    const res = validateArticleInlineLinks(art, { inventory: archivedInventory, registry });
    assert.equal(res.valid, false);
    assert.ok(res.issues.some((i) => i.code === 'ARCHIVED_INLINE_TARGET'));
    return 'Rechazado con ARCHIVED_INLINE_TARGET';
  });

  // 7. Autoenlace
  await check('3F-07: Autoenlace rechazado', () => {
    const art = makeBaseArticle({
      content: [
        {
          type: 'paragraph',
          text: 'Consulta este mismo artículo.',
          segments: [
            { type: 'text', text: 'Consulta ' },
            { type: 'link', id: 'lnk-self', anchorText: 'este mismo artículo', targetPath: '/blog/articulo/test-inline-3f/' },
            { type: 'text', text: '.' },
          ],
        },
      ],
    });
    const res = validateArticleInlineLinks(art, { inventory, registry });
    assert.equal(res.valid, false);
    assert.ok(res.issues.some((i) => i.code === 'SELF_INLINE_LINK'));
    return 'Rechazado con SELF_INLINE_LINK';
  });

  // 8. Anchor vacío
  await check('3F-08: Anchor vacío rechazado', () => {
    const blocks: BlogContentBlock[] = [
      {
        type: 'paragraph',
        text: 'Texto con enlace vacío.',
        segments: [
          { type: 'text', text: 'Texto ' },
          {
            type: 'link',
            id: 'lnk-empty',
            anchorText: '   ',
            targetPath: '/blog/articulo/que-es-el-marketing-digital/',
          },
          { type: 'text', text: 'fin.' },
        ],
      },
    ];
    const html = renderBlocks(blocks);
    assert.equal(html.includes('<a '), false, 'No debe renderizar <a> vacío');
    const res = validateArticleInlineLinks(makeBaseArticle({ content: blocks }), { inventory, registry });
    assert.equal(res.valid, false);
    assert.ok(res.issues.some((i) => i.code === 'EMPTY_INLINE_LINK_ANCHOR'));
    return 'No renderizado y rechazado con EMPTY_INLINE_LINK_ANCHOR';
  });

  // 9. Anchor genérico
  await check('3F-09: Anchor genérico rechazado', () => {
    const art = makeBaseArticle({
      content: [
        {
          type: 'paragraph',
          text: 'Para saber más, haz clic aquí.',
          segments: [
            { type: 'text', text: 'Para saber más, ' },
            {
              type: 'link',
              id: 'lnk-gen',
              anchorText: 'haz clic aquí',
              targetPath: '/blog/articulo/que-es-el-marketing-digital/',
            },
            { type: 'text', text: '.' },
          ],
        },
      ],
    });
    const res = validateArticleInlineLinks(art, { inventory, registry });
    assert.equal(res.valid, false);
    assert.ok(res.issues.some((i) => i.code === 'GENERIC_INLINE_LINK_ANCHOR'));
    return 'Rechazado con GENERIC_INLINE_LINK_ANCHOR';
  });

  // 10. URL duplicada en el mismo artículo (cuerpo)
  await check('3F-10: URL duplicada en el mismo artículo detectada', () => {
    const art = makeBaseArticle({
      content: [
        {
          type: 'paragraph',
          text: 'Primero menciona marketing digital y luego otra vez marketing digital.',
          segments: [
            {
              type: 'link',
              id: 'lnk-d1',
              anchorText: 'marketing digital',
              targetPath: '/blog/articulo/que-es-el-marketing-digital/',
            },
            { type: 'text', text: ' y luego ' },
            {
              type: 'link',
              id: 'lnk-d2',
              anchorText: 'bases de marketing',
              targetPath: '/blog/articulo/que-es-el-marketing-digital/',
            },
          ],
        },
      ],
    });
    const res = validateArticleInlineLinks(art, { inventory, registry });
    assert.equal(res.valid, false);
    assert.ok(res.issues.some((i) => i.code === 'DUPLICATE_INLINE_TARGET'));
    return 'Detectado con DUPLICATE_INLINE_TARGET';
  });

  // 11. Cuatro destinos editoriales únicos permitidos
  await check('3F-11: Cuatro destinos editoriales únicos permitidos', () => {
    const art = makeBaseArticle({
      relatedArticleSlugs: ['modelos-de-negocio-online'],
      content: [
        {
          type: 'paragraph',
          text: 'Integra proyecto digital, estrategia de contenidos, marketing digital y sistemas digitales.',
          segments: [
            {
              type: 'link',
              id: 'l1',
              anchorText: 'proyecto digital',
              targetPath: '/blog/articulo/como-disenar-un-proyecto-digital-desde-cero/',
            },
            { type: 'text', text: ', ' },
            {
              type: 'link',
              id: 'l2',
              anchorText: 'estrategia de contenidos',
              targetPath: '/blog/articulo/estrategia-de-contenidos-para-un-blog-desde-cero/',
            },
            { type: 'text', text: ', ' },
            {
              type: 'link',
              id: 'l3',
              anchorText: 'marketing digital',
              targetPath: '/blog/articulo/que-es-el-marketing-digital/',
            },
            { type: 'text', text: ' y ' },
            {
              type: 'link',
              id: 'l4',
              anchorText: 'sistemas digitales de FG Perspectiva',
              targetPath: '/sistemas-digitales/',
              relationType: 'commercial_bridge',
            },
            { type: 'text', text: '.' },
          ],
        },
      ],
    });
    // 3 artículos + 1 puente comercial = 4 únicos (relacionado vacío en este caso)
    const artFour = { ...art, relatedArticleSlugs: [] };
    const res = validateArticleInlineLinks(artFour, { inventory, registry });
    assert.equal(res.valid, true);
    assert.equal(res.budget.uniqueEditorialTargetIds.length, 4);
    assert.equal(res.budget.remainingBudget, 0);
    assert.equal(res.budget.exceedsLimit, false);
    assert.equal(res.budget.exemptStructuralCount, 1); // author_reference exento
    return '4/4 editoriales permitidos, author_reference exento (no consume cupo)';
  });

  // 12. Cinco destinos editoriales únicos rechazados
  await check('3F-12: Cinco destinos editoriales únicos rechazados', () => {
    const art = makeBaseArticle({
      relatedArticleSlugs: ['modelos-de-negocio-online'],
      content: [
        {
          type: 'paragraph',
          text: 'Cinco enlaces editoriales combinados.',
          segments: [
            {
              type: 'link',
              id: 'c1',
              anchorText: 'proyecto digital',
              targetPath: '/blog/articulo/como-disenar-un-proyecto-digital-desde-cero/',
            },
            { type: 'text', text: ', ' },
            {
              type: 'link',
              id: 'c2',
              anchorText: 'estrategia de contenidos',
              targetPath: '/blog/articulo/estrategia-de-contenidos-para-un-blog-desde-cero/',
            },
            { type: 'text', text: ', ' },
            {
              type: 'link',
              id: 'c3',
              anchorText: 'marketing digital',
              targetPath: '/blog/articulo/que-es-el-marketing-digital/',
            },
            { type: 'text', text: ', ' },
            {
              type: 'link',
              id: 'c4',
              anchorText: 'sistemas digitales',
              targetPath: '/sistemas-digitales/',
              relationType: 'commercial_bridge',
            },
          ],
        },
      ],
    });
    const res = validateArticleInlineLinks(art, { inventory, registry });
    assert.equal(res.valid, false);
    assert.equal(res.budget.exceedsLimit, true);
    assert.equal(res.budget.uniqueEditorialTargetIds.length, 5);
    assert.ok(res.issues.some((i) => i.code === 'ARTICLE_EDITORIAL_BUDGET_EXCEEDED'));
    return '5/4 rechazado con ARTICLE_EDITORIAL_BUDGET_EXCEEDED (cuerpo + relacionado)';
  });

  // 13. Destino repetido entre cuerpo y relacionados
  await check('3F-13: Destino repetido entre cuerpo y relacionados detectado', () => {
    const art = makeBaseArticle({
      relatedArticleSlugs: ['que-es-el-marketing-digital'],
      content: [
        {
          type: 'paragraph',
          text: 'Lee también marketing digital.',
          segments: [
            { type: 'text', text: 'Lee también ' },
            {
              type: 'link',
              id: 'rep-1',
              anchorText: 'marketing digital',
              targetPath: '/blog/articulo/que-es-el-marketing-digital/',
            },
            { type: 'text', text: '.' },
          ],
        },
      ],
    });
    const res = validateArticleInlineLinks(art, { inventory, registry });
    assert.equal(res.valid, false);
    assert.ok(res.issues.some((i) => i.code === 'DUPLICATE_BODY_AND_RELATED_TARGET'));
    assert.ok(res.budget.duplicateTargetIds.includes('art-marketing-001'));
    return 'Detectado con DUPLICATE_BODY_AND_RELATED_TARGET y budget.duplicateTargetIds';
  });

  // 14. Compatibilidad con bloques antiguos y todos los 12 artículos reales
  await check('3F-14: Compatibilidad con bloques antiguos y los 12 artículos reales', async () => {
    const slugs = Object.keys(BLOG_ARTICLE_LOADERS);
    assert.equal(slugs.length, 12, `Esperados 12 artículos reales, encontrados ${slugs.length}`);
    for (const slug of slugs) {
      const article = await BLOG_ARTICLE_LOADERS[slug]();
      const syntax = validateBlogArticle(article);
      assert.equal(syntax.valid, true, `Validación sintáctica falló en ${slug}`);
      const inlineCheck = validateArticleInlineLinks(article, { inventory, registry });
      assert.equal(inlineCheck.valid, true, `Validación inline falló en ${slug}: ${JSON.stringify(inlineCheck.issues)}`);
      const html = renderBlocks(article.content, article.path);
      assert.ok(html.length > 100, `Render vacío en ${slug}`);
    }
    return `${slugs.length}/12 artículos reales válidos y renderizados sin cambios editoriales`;
  });

  // 15. Seguridad XSS / HTML inseguro
  await check('3F-15: Bloqueo de HTML inseguro, javascript: y URLs externas en segments', () => {
    const unsafeBlocks: BlogContentBlock[] = [
      {
        type: 'paragraph',
        text: 'Prueba seguridad.',
        segments: [
          { type: 'text', text: '<script>alert(1)</script> ' },
          {
            type: 'link',
            id: 'xss-1',
            anchorText: 'enlace malicioso',
            targetPath: 'javascript:alert(1)',
          },
          { type: 'text', text: ' ' },
          {
            type: 'link',
            id: 'ext-1',
            anchorText: 'externo simulado',
            targetPath: 'https://sitio-externo.example/pagina/',
          },
        ],
      },
    ];
    const html = renderBlocks(unsafeBlocks);
    assert.equal(html.includes('<script>'), false, 'Etiqueta <script> debe estar escapada');
    assert.ok(html.includes('&lt;script&gt;'));
    assert.equal(html.includes('href="javascript:'), false, 'No debe emitir href javascript:');
    assert.equal(html.includes('href="https://sitio-externo'), false, 'No debe emitir href externo');
    const res = validateArticleInlineLinks(makeBaseArticle({ content: unsafeBlocks }), { inventory, registry });
    assert.equal(res.valid, false);
    assert.equal(res.issues.filter((i) => i.code === 'UNSAFE_INLINE_LINK_TARGET').length, 2);
    return 'HTML escapado, sin <a> inseguros y 2 UNSAFE_INLINE_LINK_TARGET rechazados';
  });

  // 16. Integración con auditoría 3D y preflight 3E
  await check('3F-16: Detección por auditoría 3D e integración con preflight 3E', () => {
    const blocks: BlogContentBlock[] = [
      {
        type: 'paragraph',
        text: 'Consulta modelos de negocio online y sistemas digitales.',
        segments: [
          { type: 'text', text: 'Consulta ' },
          {
            type: 'link',
            id: 'aud-1',
            anchorText: 'modelos de negocio online',
            targetPath: '/blog/articulo/modelos-de-negocio-online/',
          },
          { type: 'text', text: ' y ' },
          {
            type: 'link',
            id: 'aud-2',
            anchorText: 'sistemas digitales',
            targetPath: '/sistemas-digitales/',
            relationType: 'commercial_bridge',
          },
          { type: 'text', text: '.' },
        ],
      },
    ];
    const renderedMain = renderBlocks(blocks, '/blog/articulo/como-disenar-un-proyecto-digital-desde-cero/');
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'fg-3f-3d-'));
    try {
      const files: Record<string, string> = {
        'dist/blog/articulo/como-disenar-un-proyecto-digital-desde-cero/index.html': `<!doctype html><html><body><header></header><main>${renderedMain}</main><footer></footer></body></html>`,
        'dist/blog/articulo/modelos-de-negocio-online/index.html': '<!doctype html><html><body><main></main></body></html>',
        'dist/sistemas-digitales/index.html': '<!doctype html><html><body><main></main></body></html>',
      };
      for (const [rel, content] of Object.entries(files)) {
        const full = path.join(tmpRoot, rel);
        fs.mkdirSync(path.dirname(full), { recursive: true });
        fs.writeFileSync(full, content, 'utf-8');
      }
      const audit = runHtmlLinkAudit({ projectRoot: tmpRoot, distDirRelative: 'dist', inventory, registry });
      const contextual = audit.detectedLinks.find((l) => l.relationType === 'editorial_contextual');
      const bridge = audit.detectedLinks.find((l) => l.relationType === 'commercial_bridge');
      assert.ok(contextual, '3D debe detectar editorial_contextual');
      assert.ok(bridge, '3D debe detectar commercial_bridge');
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
    const pf = runEditorialPreflight(
      {
        provisionalTitle: 'Prueba de compatibilidad con preflight',
        topicDescription: 'Verificar compatibilidad 3E con enlaces contextuales.',
        primaryKeyword: 'compatibilidad preflight',
        searchIntent: 'informational',
        articleObjective: 'Validar integración técnica 3E–3F.',
      },
      { inventory, registry }
    );
    assert.equal(pf.outboundLinks.maxEditorialDestinations, 4);
    return '3D detecta editorial_contextual + commercial_bridge; 3E mantiene tope de 4';
  });

  const failed = results.filter((r) => !r.passed);
  console.log('\n================================================================');
  console.log(`RESUMEN ETAPA 3F: ${results.length - failed.length}/${results.length} PRUEBAS PASADAS (${failed.length} FALLIDAS)`);
  console.log('================================================================');
  if (failed.length > 0) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
