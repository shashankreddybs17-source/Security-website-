import assert from 'node:assert/strict';
import test from 'node:test';
import {
  llmsText,
  pageMetadata,
  sitemapUrls,
  siteOrigin,
  structuredData,
} from '../src/data/siteMetadata.js';
import { allServices } from '../src/data/services.js';
import { blogPosts } from '../src/data/blogPosts.js';
import { routeHtml, seoBuildPlugin } from '../scripts/seo-build.mjs';
import { readFileSync } from 'node:fs';

test('development routes include body content and route-specific canonical URLs', async () => {
  const middlewares = [];
  seoBuildPlugin().configureServer({
    middlewares: {
      use: (handler) => {
        middlewares.push(handler);
      },
    },
    transformIndexHtml: async (_url, html) => html,
  });
  for (const path of ['/robots.txt', '/sitemap.xml?check=1', '/llms.txt']) {
    for (const method of ['GET', 'HEAD']) {
      let body;
      const headers = {};
      const response = {
        setHeader: (key, value) => {
          headers[key] = value;
        },
        end: (value) => {
          body = value;
        },
      };
      for (const middleware of middlewares) {
        let passed = false;
        await middleware({ url: path, method }, response, () => {
          passed = true;
        });
        if (!passed) break;
      }
      assert.equal(response.statusCode, 200);
      assert.ok(!headers['Content-Type'].includes('text/html'));
      if (method === 'HEAD') assert.equal(body, undefined);
      else if (path.startsWith('/robots')) assert.ok(body.includes('User-agent:'));
      else if (path.startsWith('/sitemap')) assert.ok(body.includes('<urlset'));
      else assert.ok(body.includes('Hi-Tech Protection Security'));
    }
  }
  for (const path of ['/', '/about-us', '/services/hotel-security', `/blog/${blogPosts[0].slug}`]) {
    let body;
    const headers = {};
    const response = {
      setHeader: (key, value) => (headers[key] = value),
      end: (value) => (body = value),
    };
    for (const middleware of middlewares) {
      let passed = false;
      await middleware({ url: path, method: 'GET' }, response, () => (passed = true));
      if (!passed) break;
    }
    assert.equal(response.statusCode, 200);
    assert.match(headers['Content-Type'], /text\/html/);
    assert.match(body, /<main id="seo-content">[\s\S]+<\/main>/);
    assert.match(body, new RegExp(`<link rel="canonical" href="https://htpsecurity\\.in${path === '/' ? '/' : path}">`));
  }
});

test('service metadata and canonicals use canonical service slug URLs', () => {
  for (const service of allServices) {
    const meta = pageMetadata(
      `/services/${service.id}`,
      '?tracking=ignored',
      'https://example.com',
    );
    assert.notEqual(meta.title, `${service.title} | Hi-Tech Protection Security`);
    assert.notEqual(meta.description, service.text);
    assert.equal(meta.canonical, `https://example.com/services/${service.id}`);
    assert.equal(
      pageMetadata('/services', `?service=${service.id}`, 'https://example.com').canonical,
      `https://example.com/services/${service.id}`,
    );
  }
  assert.equal(pageMetadata('/faq/').canonical, pageMetadata('/faqs').canonical);
  assert.equal(pageMetadata('/contact').canonical, pageMetadata('/contact-us').canonical);
  assert.equal(
    pageMetadata('/services', '?service=unknown').title,
    'Security & Facility Management Services | Hi-Tech Protection',
  );
  assert.throws(() => siteOrigin('javascript:alert(1)'));
});

test('build emits unique sitemap URLs and crawl rules using the configured origin', () => {
  const origin = 'https://example.com';
  const urls = sitemapUrls(origin);
  assert.equal(urls.length, 6 + allServices.length + blogPosts.length);
  assert.equal(new Set(urls).size, urls.length);
  const files = [];
  seoBuildPlugin(origin).generateBundle.call({ emitFile: (file) => files.push(file) });
  assert.match(
    files.find((file) => file.fileName === 'robots.txt').source,
    /Sitemap: https:\/\/example.com\/sitemap.xml/,
  );
  const xml = files.find((file) => file.fileName === 'sitemap.xml').source;
  assert.equal((xml.match(/<url>/g) || []).length, urls.length);
  assert.ok(xml.includes('/services/gunman-services'));
  assert.match(files.find((file) => file.fileName === 'llms.txt').source, /https:\/\/example.com/);
  assert.match(llmsText(origin), /Business details/);
  const article = blogPosts[0];
  const articleSource = routeHtml(
    '<html><head></head><body><div id="root"></div></body></html>',
    `/blog/${article.slug}`,
    origin,
  );
  assert.match(articleSource, new RegExp(`<h1>${article.title}</h1>`));
  assert.ok(articleSource.includes(article.contentHtml));
  assert.match(articleSource, new RegExp(`rel="canonical" href="${origin}/blog/${article.slug}"`));
  assert.match(articleSource, /"@type":"BlogPosting"/);
});

test('structured data describes the business and only the matching page type', () => {
  const [business, website] = structuredData('/');
  assert.equal(business['@type'], 'LocalBusiness');
  assert.equal(business['@id'], 'https://htpsecurity.in/#localbusiness');
  assert.equal(business.url, 'https://htpsecurity.in/');
  assert.equal(business.telephone, '+917259537223');
  assert.equal(business.areaServed.name, 'Bengaluru');
  assert.equal(website.publisher['@id'], business['@id']);
  const faqSchema = structuredData('/faqs');
  assert.deepEqual(faqSchema[0], business);
  assert.ok(faqSchema.some((item) => item['@type'] === 'FAQPage'));
  const serviceSchema = structuredData('/services/hotel-security', '', 'https://example.com');
  assert.ok(serviceSchema.some((item) => item['@type'] === 'Service'));
});

test('FAQ and service metadata use the same icon as the document head', () => {
  const origin = 'https://htpsecurity.in';
  const html = readFileSync('index.html', 'utf8');
  const getIcon = ({ tags }) => tags.find((tag) => tag.attrs.rel === 'icon').attrs;
  const plugin = seoBuildPlugin(origin);
  const transformed = plugin.transformIndexHtml(html, {});
  const icon = getIcon(transformed);
  assert.equal(icon.href, `${origin}/favicon-v2.png`);
  assert.equal(icon.type, 'image/png');
  assert.equal(icon.sizes, '192x192');
  assert.equal(getIcon(plugin.transformIndexHtml(html, { server: {} })).href, '/favicon-v2.png');
  assert.doesNotMatch(html, /rel="(?:shortcut )?icon"/);
  assert.doesNotMatch(html, /application\/ld\+json/);
  const initialSchema = JSON.parse(
    transformed.tags.find((tag) => tag.attrs.id === 'structured-data').children,
  );
  assert.deepEqual(initialSchema, structuredData('/')[0]);
  assert.equal(initialSchema.logo, icon.href);
  const routes = [['/faqs', ''], ...allServices.map(({ id }) => [`/services/${id}`, ''])];
  for (const [path, search] of routes) {
    assert.equal(pageMetadata(path, search, origin).image, icon.href);
    assert.equal(structuredData(path, search, origin)[0].logo, icon.href);
  }
});

test('legacy favicon aliases use the current versioned icon', () => {
  const current = readFileSync('public/favicon-v2.png');
  assert.deepEqual(readFileSync('public/favicon.png'), current);
  const ico = readFileSync('public/favicon.ico');
  assert.deepEqual([...ico.subarray(0, 4)], [0, 0, 1, 0]);
  assert.ok(ico.length > 1000);
});

test('immutable cache policy applies only to hashed JS/CSS, while HTML revalidates', () => {
  const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const immutable = config.headers.find((rule) =>
    rule.headers.some((header) => header.value.includes('immutable')),
  );
  const pattern = new RegExp(
    '^/assets/' + immutable.source.slice('/assets/:file('.length, -1) + '$',
  );
  assert.ok(pattern.test('/assets/index-Ab_cd123.js'));
  assert.ok(pattern.test('/assets/About-Cc0Bs66w.css'));
  assert.ok(!pattern.test('/assets/hitech/new-uniform/bodyguards.webp'));
  assert.ok(!pattern.test('/assets/fonts/archivo-latin.woff2'));
  assert.ok(config.headers[0].headers[0].value.includes('must-revalidate'));
  assert.equal(config.cleanUrls, true);
  assert.deepEqual(config.rewrites, [{ source: '/(.*)', destination: '/index.html' }]);
});
