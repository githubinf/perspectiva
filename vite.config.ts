import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv, Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { CANONICAL_URLS, HTML_SITEMAP_PATH, LEGAL_PATHS } from './constants.tsx';
import { getPageMeta } from './seo.ts';
import { generateSitemapXml } from './sitemap.ts';
import { getValidStaticBlogRoutePaths, isValidBlogRoutePath } from './blog/blogRoutes.ts';

const BASE_URL = 'https://fgperspectiva.vercel.app';

const normalizeRoutePath = (raw: string): string => {
  const clean = (raw.split('?')[0].split('#')[0] || '/').trim();
  if (!clean || clean === '/') return '/';
  const withLeading = clean.startsWith('/') ? clean : `/${clean}`;
  return withLeading.endsWith('/') ? withLeading : `${withLeading}/`;
};

const VALID_ROUTE_PATHS = new Set<string>([
  ...CANONICAL_URLS.map((url) => normalizeRoutePath(url.replace(BASE_URL, ''))),
  ...LEGAL_PATHS.map((p) => normalizeRoutePath(p)),
  normalizeRoutePath(HTML_SITEMAP_PATH),
  ...getValidStaticBlogRoutePaths().map((p) => normalizeRoutePath(p)),
]);

const LEGAL_ROUTE_SET = new Set<string>([
  ...LEGAL_PATHS.map((p) => normalizeRoutePath(p)),
  normalizeRoutePath(HTML_SITEMAP_PATH),
]);

const shouldHandleAsUnknownHtmlRoute = (url?: string, method?: string, accept?: string): boolean => {
  if (!url || (method !== 'GET' && method !== 'HEAD')) return false;
  const pathname = url.split('?')[0].split('#')[0] || '/';

  if (
    pathname.startsWith('/@') ||
    pathname.startsWith('/__') ||
    pathname.startsWith('/node_modules/')
  ) {
    return false;
  }

  // Skip explicit file/asset requests (e.g. .tsx, .ts, .css, .png, .xml, .txt, .json)
  const lastSegment = pathname.split('/').filter(Boolean).pop() || '';
  if (lastSegment.includes('.')) {
    return false;
  }

  if (accept && !accept.includes('text/html') && !accept.includes('*/*')) {
    return false;
  }

  const normalized = normalizeRoutePath(pathname);
  if (normalized === '/blog/' || normalized.startsWith('/blog/')) {
    return !isValidBlogRoutePath(normalized);
  }

  return !VALID_ROUTE_PATHS.has(normalized);
};

const escapeHtmlAttr = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const injectDevHeadMeta = (rawHtml: string, meta: ReturnType<typeof getPageMeta>): string => {
  let html = rawHtml
    .replace(/<title>.*?<\/title>/is, `<title>${escapeHtmlAttr(meta.title)}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtmlAttr(meta.description)}">`
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${meta.canonical}">`
    )
    .replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="robots" content="${meta.robotsContent || (meta.noindex ? 'noindex, nofollow' : 'index, follow')}">`
    );

  const resolvedOgTitle = meta.ogTitle || meta.title;
  const resolvedOgDesc = meta.ogDescription || meta.description;
  const ogTags = [
    `<meta property="og:type" content="${meta.ogType}">`,
    `<meta property="og:title" content="${escapeHtmlAttr(resolvedOgTitle)}">`,
    `<meta property="og:description" content="${escapeHtmlAttr(resolvedOgDesc)}">`,
    `<meta property="og:url" content="${meta.canonical}">`,
    `<meta property="og:site_name" content="FG Perspectiva">`,
    meta.ogLocale ? `<meta property="og:locale" content="${escapeHtmlAttr(meta.ogLocale)}">` : '',
    meta.ogImage ? `<meta property="og:image" content="${meta.ogImage}">` : '',
    meta.ogImageAlt ? `<meta property="og:image:alt" content="${escapeHtmlAttr(meta.ogImageAlt)}">` : '',
  ]
    .filter(Boolean)
    .join('\n  ');

  html = html.replace(/<meta\s+property="og:[^"]+"\s+content="[^"]*"\s*\/?>\n?/gi, '');
  html = html.replace('</head>', `  ${ogTags}\n</head>`);

  const resolvedTwitterTitle = meta.twitterTitle || resolvedOgTitle;
  const resolvedTwitterDesc = meta.twitterDescription || resolvedOgDesc;
  const resolvedTwitterImage = meta.twitterImage || meta.ogImage;
  const twitterTags = [
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeHtmlAttr(resolvedTwitterTitle)}">`,
    `<meta name="twitter:description" content="${escapeHtmlAttr(resolvedTwitterDesc)}">`,
    resolvedTwitterImage ? `<meta name="twitter:image" content="${resolvedTwitterImage}">` : '',
    meta.twitterImageAlt ? `<meta name="twitter:image:alt" content="${escapeHtmlAttr(meta.twitterImageAlt)}">` : '',
  ]
    .filter(Boolean)
    .join('\n  ');

  html = html.replace(/<meta\s+name="twitter:[^"]+"\s+content="[^"]*"\s*\/?>\n?/gi, '');
  html = html.replace('</head>', `  ${twitterTags}\n</head>`);

  const schemaJson = JSON.stringify(meta.schema, null, 2);
  const schemaTag = `<script type="application/ld+json" id="schema-org-jsonld">\n${schemaJson}\n  </script>`;
  html = html.replace(/<script[^>]*id="schema-org-jsonld"[^>]*>[\s\S]*?<\/script>/i, '');
  html = html.replace('</head>', `  ${schemaTag}\n</head>`);

  return html;
};

function realHttp404Plugin(): Plugin {
  return {
    name: 'real-http-404-middleware',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '').split('?')[0].split('#')[0];
        if ((req.method === 'GET' || req.method === 'HEAD') && pathname === '/sitemap.xml') {
          const xml = generateSitemapXml();
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.end(req.method === 'HEAD' ? '' : xml);
          return;
        }

        const normalized = normalizeRoutePath(pathname);
        const acceptsHtml =
          !req.headers.accept || req.headers.accept.includes('text/html') || req.headers.accept.includes('*/*');
        const isLegalRoute = LEGAL_ROUTE_SET.has(normalized);
        const isValidBlogRoute =
          (normalized === '/blog/' || normalized.startsWith('/blog/')) &&
          isValidBlogRoutePath(normalized);

        if ((req.method === 'GET' || req.method === 'HEAD') && acceptsHtml && (isLegalRoute || isValidBlogRoute)) {
          try {
            const indexPath = path.resolve(__dirname, 'index.html');
            const rawHtml = fs.readFileSync(indexPath, 'utf-8');
            const transformedHtml = await server.transformIndexHtml(req.url || normalized, rawHtml);
            const meta = getPageMeta(normalized);
            const pageHtml = isValidBlogRoute
              ? injectDevHeadMeta(transformedHtml, meta)
              : transformedHtml
                  .replace(/<title>.*?<\/title>/is, `<title>${meta.title}</title>`)
                  .replace(
                    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
                    `<meta name="description" content="${meta.description}">`
                  )
                  .replace(
                    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
                    `<link rel="canonical" href="${meta.canonical}">`
                  )
                  .replace(
                    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
                    `<meta name="robots" content="${meta.robotsContent || (meta.noindex ? 'noindex, nofollow' : 'index, follow')}">`
                  );

            res.statusCode = 200;
            res.setHeader('Content-Type', 'text/html; charset=utf-8');
            res.end(req.method === 'HEAD' ? '' : pageHtml);
            return;
          } catch (err) {
            return next(err as Error);
          }
        }

        if (!shouldHandleAsUnknownHtmlRoute(req.url, req.method, req.headers.accept)) {
          return next();
        }

        try {
          const indexPath = path.resolve(__dirname, 'index.html');
          const rawHtml = fs.readFileSync(indexPath, 'utf-8');
          const transformedHtml = await server.transformIndexHtml(req.url || '/404/', rawHtml);
          const notFoundHtml = transformedHtml.replace(
            /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
            '<meta name="robots" content="noindex, nofollow">'
          );

          res.statusCode = 404;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(req.method === 'HEAD' ? '' : notFoundHtml);
        } catch (err) {
          next(err as Error);
        }
      });
    },
    configurePreviewServer(server) {
      server.middlewares.use((req, res, next) => {
        const pathname = (req.url || '').split('?')[0].split('#')[0];
        if ((req.method === 'GET' || req.method === 'HEAD') && pathname === '/sitemap.xml') {
          const distSitemapPath = path.resolve(__dirname, 'dist', 'sitemap.xml');
          const xml = fs.existsSync(distSitemapPath)
            ? fs.readFileSync(distSitemapPath, 'utf-8')
            : generateSitemapXml();
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/xml; charset=utf-8');
          res.end(req.method === 'HEAD' ? '' : xml);
          return;
        }

        if (!shouldHandleAsUnknownHtmlRoute(req.url, req.method, req.headers.accept)) {
          return next();
        }

        const dist404Path = path.resolve(__dirname, 'dist', '404.html');
        if (!fs.existsSync(dist404Path)) {
          return next();
        }

        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(req.method === 'HEAD' ? '' : fs.readFileSync(dist404Path, 'utf-8'));
      });
    }
  };
}

export default defineConfig(({ mode }) => {
    const _env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react(), tailwindcss(), realHttp404Plugin()],
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      }
    };
});
