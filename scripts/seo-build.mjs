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
import { allServices } from '../src/data/services.js';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const escape = (value) =>
  value.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char],
  );

const routePath = (url) => new URL(url).pathname;

const staticFaqs = [
  ['What types of security services do you offer?', 'We provide trained security personnel for hotels, banks, corporate offices, industrial units, commercial buildings and residential apartments.'],
  ['How do I determine the right security service for my needs?', 'Share your location, premises type and security requirements. Our approach focuses on personnel and practices suited to each location.'],
  ['How are your security personnel prepared?', 'Our personnel are selected and trained to maintain a safe environment and conduct themselves with professionalism and courtesy.'],
  ['Who manages your security operations?', 'Our organisation is managed by experienced and trained Ex-Army personnel, bringing military discipline, alertness, responsibility and leadership.'],
  ['How can I discuss security coverage and pricing?', 'Call +91 72595 37223 or email hitechprotectionsecurity@gmail.com with your location and requirements to discuss your assignment.'],
];

const staticPages = {
  '/': `<main><section><h1>Dependable security. For Bengaluru’s businesses and communities.</h1><p>Trained personnel. Military discipline. Protection built around your premises.</p><a href="tel:+917259537223">+91 72595 37223</a> <a href="/contact-us">Discuss your security</a></section><section><h2>Protection You Can Rely On</h2><p>Hi-Tech Protection Security is a Bengaluru-based security management company providing reliable protection for businesses, institutions and residential communities.</p><h3>Our Approach to Protection</h3><ul><li>Military Discipline</li><li>Ex-Army Management</li><li>Trained Professionals</li><li>Vigilance and Responsibility</li></ul></section><section><h2>Security and Facility Services</h2><ul>${allServices.map((s) => `<li><h3><a href="/services/${s.id}">${escape(s.title)}</a></h3><p>${escape(s.text)}</p></li>`).join('')}</ul></section><section><h2>Why Choose Hi-Tech Protection Security</h2><p>Experienced leadership, prepared personnel, a site-specific approach, and professional conduct support reliable security operations.</p></section><section><h2>Our Credentials and Team</h2><p>Our team brings training, supervision and operational experience to security assignments across Bengaluru.</p></section><section><h2>Your Security Resource</h2><ul>${blogPosts.slice(0, 4).map((p) => `<li><a href="/blog/${p.slug}">${escape(p.title)}</a></li>`).join('')}</ul><a href="/blog">View all articles</a></section>${faqMarkup()}<section><h2>Plan your protection</h2><p>Talk to our team about the requirements of your premises.</p><a href="/contact-us">Contact Us</a></section></main>`,
  '/about-us': `<main><h1>About Us</h1><section><h2>Your Trusted Security Partner</h2><p>Hi-Tech Protection Security is a Bengaluru-based security management company providing professional protection for businesses, institutions and residential communities.</p></section><section><h2>Training and Professional Standards</h2><p>Personnel are prepared to understand their responsibilities, follow site procedures and maintain a professional, courteous presence.</p></section><section><h2>Our Approach</h2><p>We consider the nature of each site, its access points, people and daily operations when discussing security arrangements.</p></section><section><h2>Our Story</h2><p>Hi-Tech Protection Security is associated with Hi-Tech Security Force, established in 2008, and brings experienced Ex-Army management to security operations.</p></section><section><h2>Our People</h2><p>Trained security personnel support the day-to-day safety of client premises.</p></section>${faqMarkup()}<section><h2>Discuss your requirements</h2><a href="/contact-us">Contact Us</a></section></main>`,
  '/services': `<main><h1>Security and Facility Management Services</h1><p>Professional support in Bengaluru for hotels, banks, offices, factories, commercial buildings and apartments.</p>${allServices.map((s) => `<section><h2><a href="/services/${s.id}">${escape(s.title)}</a></h2><p>${escape(s.text)}</p><a href="/services/${s.id}">Learn more</a></section>`).join('')}<a href="/contact-us">Enquire about services</a></main>`,
  '/faqs': `<main><h1>Frequently Asked Questions</h1>${faqMarkup()}</main>`,
  '/contact-us': `<main><h1>Contact Us</h1><section><h2>The right protection starts with a conversation.</h2><p>Have a question about coverage, your premises or a new security requirement? Reach our Bengaluru team.</p><h3>Our Bengaluru office</h3><address>No. 28, Shop No. 2, 3rd Cross, Vinayaka Nagar, JP Nagar 5th Phase, Bengaluru - 560 078</address><h3>Speak with us</h3><a href="tel:+917259537223">+91 72595 37223</a><h3>Send an email</h3><a href="mailto:hitechprotectionsecurity@gmail.com">hitechprotectionsecurity@gmail.com</a><h3>Before you visit</h3><p>Call or email to confirm office availability and discuss your requirements before travelling.</p></section></main>`,
  '/blog': `<main><h1>Security Insights and Tips</h1><p>Practical security articles and updates from Hi-Tech Protection Security.</p>${blogPosts.map((p) => `<article><h2><a href="/blog/${p.slug}">${escape(p.title)}</a></h2><p>${escape(p.metaDescription || p.paragraphs[0])}</p></article>`).join('')}</main>`,
};

function faqMarkup() {
  return `<section><h2>Common Questions</h2>${staticFaqs.map(([q, a]) => `<article><h3>${escape(q)}</h3><p>${escape(a)}</p></article>`).join('')}</section>`;
}

function serviceMarkup(service) {
  return `<main><nav><a href="/">Home</a> / <a href="/services">Services</a></nav><section><h1>${escape(service.title)}</h1><p>${escape(service.text)}</p><h2>What this service supports</h2><p>Site-specific security arrangements, assigned responsibilities and professional day-to-day support for your premises.</p><h2>Discuss ${escape(service.title)}</h2><p>Contact Hi-Tech Protection Security to discuss requirements in Bengaluru.</p><a href="/contact-us">Enquire About This Service</a> <a href="tel:+917259537223">+91 72595 37223</a></section></main>`;
}

function staticBlogMarkup(post) {
  return `<main><article><nav><a href="/">Home</a> / <a href="/blog">Blog</a></nav><h1>${escape(post.title)}</h1><img src="${escape(post.image)}" alt="${escape(post.imageAlt)}" width="${post.imageWidth}" height="${post.imageHeight}">${post.contentHtml}<a href="/contact-us">Discuss your requirements</a></article></main>`;
}

export function routeHtml(baseHtml, pathname, origin) {
  const meta = pageMetadata(pathname, '', origin);
  const post = blogPosts.find((item) => pathname === `/blog/${item.slug}`);
  const service = allServices.find((item) => pathname === `/services/${item.id}`);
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
  const body = post ? staticBlogMarkup(post) : service ? serviceMarkup(service) : staticPages[pathname];
  const completeBody = body?.replace('<main>', '<main id="seo-content">');
  if (completeBody)
    html = html.replace(/<div\s+id="root"\s*>\s*<\/div>/i, `<div id="root">${completeBody}</div>`);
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
      server.middlewares.use(async (request, response, next) => {
        if (!['GET', 'HEAD'].includes(request.method)) return next();
        let pathname;
        try {
          pathname = decodeURIComponent(new URL(request.url, 'https://site.invalid').pathname).replace(/\/$/, '') || '/';
        } catch {
          return next();
        }
        const route = pathname === '/faq' ? '/faqs' : pathname === '/contact' ? '/contact-us' : pathname;
        const knownRoute = route === '/' || route in staticPages || allServices.some((item) => route === `/services/${item.id}`) || blogPosts.some((item) => route === `/blog/${item.slug}`);
        if (!knownRoute || /\.[^/]+$/.test(route)) return next();
        try {
          const baseHtml = await readFileSync(join(process.cwd(), 'index.html'), 'utf8');
          const transformed = await server.transformIndexHtml(request.url, routeHtml(baseHtml, route, origin));
          response.statusCode = 200;
          response.setHeader('Content-Type', 'text/html; charset=utf-8');
          response.end(request.method === 'HEAD' ? undefined : transformed);
        } catch (error) {
          next(error);
        }
      });
    },
    transformIndexHtml(html, { server, path = '/' }) {
      // Route documents already carry route-specific head tags from routeHtml.
      if (/<link\s+rel=["']canonical["']/i.test(html)) return html;
      const pathname = new URL(path, origin).pathname;
      const meta = pageMetadata(pathname, new URL(path, origin).search, origin);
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
        // Emit route HTML for every sitemap page, including the homepage.
        const outputPath = pathname === '/' ? join(outputDirectory, 'index.html') : join(outputDirectory, `${pathname.slice(1)}.html`);
        mkdirSync(dirname(outputPath), { recursive: true });
        writeFileSync(outputPath, routeHtml(baseHtml, pathname, origin));
      }
    },
  };
}
