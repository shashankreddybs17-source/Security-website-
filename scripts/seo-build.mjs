import {
  defaultSiteOrigin,
  pageMetadata,
  siteOrigin,
  siteIconPath,
  sitemapUrls,
  siteName,
  llmsText,
  localBusinessStructuredData,
  structuredData,
} from '../src/data/siteMetadata.js';
import { blogPosts } from '../src/data/blogPosts.js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const escape = (value) =>
  value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char],
  );

const routePath = (url) => new URL(url).pathname;

const staticBlogBody = (post) => `
<main id="seo-content">
  <article>
    <nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/blog">Blog</a></nav>
    <h1>${escape(post.title)}</h1>
    <img src="${escape(post.image)}" alt="${escape(post.imageAlt)}" width="${post.imageWidth}" height="${post.imageHeight}" />
    ${post.contentHtml}
  </article>
</main>`;

export function routeHtml(baseHtml, pathname, origin) {
  const meta = pageMetadata(pathname, '', origin);
  const post = blogPosts.find((item) => pathname === `/blog/${item.slug}`);
  const schema = JSON.stringify(structuredData(pathname, '', origin)).replaceAll('<', '\\u003c');
  const head = `
    <title>${escape(meta.title)}</title>
    <meta name="description" content="${escape(meta.description)}">
    <link rel="canonical" href="${escape(meta.canonical)}">
    <meta property="og:title" content="${escape(meta.title)}">
    <meta property="og:description" content="${escape(meta.description)}">
    <meta property="og:url" content="${escape(meta.canonical)}">
    <meta property="og:image" content="${escape(meta.image)}">
    <meta property="og:type" content="${post ? 'article' : 'website'}">
    <meta property="og:site_name" content="${escape(siteName)}">
    <script id="structured-data" type="application/ld+json">${schema}</script>`;
  let html = baseHtml
    .replace(/\s*<title>[\s\S]*?<\/title>/i, '')
    .replace(/\s*<meta\s+name=["']description["'][^>]*>/gi, '')
    .replace(/\s*<link\s+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/\s*<meta\s+property=["']og:[^"']+["'][^>]*>/gi, '')
    .replace(/\s*<script\s+id=["']structured-data["'][^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace('</head>', `${head}\n  </head>`);
  if (post) html = html.replace('<div id="root"></div>', `<div id="root">${staticBlogBody(post)}</div>`);
  return html;
}

export function seoBuildPlugin(originValue = defaultSiteOrigin) {
  const origin = siteOrigin(originValue);
  const localBusinessJson = JSON.stringify(localBusinessStructuredData(origin)).replaceAll(
    '<',
    '\\u003c',
  );
  const discoveryFiles = {
    '/robots.txt': {
      type: 'text/plain; charset=utf-8',
      source: `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
    },
    '/sitemap.xml': {
      type: 'application/xml; charset=utf-8',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapUrls(
        origin,
      )
        .map((url) => `  <url><loc>${escape(url)}</loc></url>`)
        .join('\n')}\n</urlset>\n`,
    },
    '/llms.txt': {
      type: 'text/plain; charset=utf-8',
      source: llmsText(origin),
    },
  };
  return {
    name: 'site-discovery-metadata',
    configureServer(server) {
      // These endpoints must precede Vite's SPA fallback, including in development.
      server.middlewares.use((request, response, next) => {
        const file = discoveryFiles[request.url?.split('?')[0]];
        if (!file || !['GET', 'HEAD'].includes(request.method)) return next();
        response.statusCode = 200;
        response.setHeader('Content-Type', file.type);
        response.end(request.method === 'HEAD' ? undefined : file.source);
      });
    },
    transformIndexHtml(html, { server }) {
      const meta = pageMetadata('/', '', origin);
      return {
        html,
        tags: [
          {
            tag: 'script',
            attrs: { id: 'structured-data', type: 'application/ld+json' },
            children: localBusinessJson,
            injectTo: 'head',
          },
          {
            tag: 'link',
            attrs: {
              rel: 'icon',
              type: 'image/png',
              sizes: '192x192',
              href: server ? siteIconPath : meta.image,
            },
            injectTo: 'head',
          },
          { tag: 'link', attrs: { rel: 'canonical', href: meta.canonical }, injectTo: 'head' },
          ...Object.entries({
            title: meta.title,
            description: meta.description,
            url: meta.canonical,
            image: meta.image,
            type: 'website',
            site_name: siteName,
          }).map(([key, content]) => ({
            tag: 'meta',
            attrs: { property: `og:${key}`, content },
            injectTo: 'head',
          })),
        ],
      };
    },
    generateBundle() {
      for (const [path, file] of Object.entries(discoveryFiles))
        this.emitFile({ type: 'asset', fileName: path.slice(1), source: file.source });
    },
    writeBundle(options) {
      const outputDirectory = options.dir || 'dist';
      const baseHtml = readFileSync(join(outputDirectory, 'index.html'), 'utf8');
      for (const url of sitemapUrls(origin)) {
        const pathname = routePath(url);
        if (pathname === '/') continue;
        // Vercel cleanUrls maps /blog/example to /blog/example.html before the SPA fallback.
        const outputPath = join(outputDirectory, `${pathname.slice(1)}.html`);
        mkdirSync(dirname(outputPath), { recursive: true });
        writeFileSync(outputPath, routeHtml(baseHtml, pathname, origin));
      }
    },
  };
}
