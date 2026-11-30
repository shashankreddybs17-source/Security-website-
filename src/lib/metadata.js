import { pageMetadata, siteName, structuredData } from '../data/siteMetadata.js';

export function updateMetadata(pathname, search = '', origin) {
  const data = pageMetadata(pathname, search, origin);
  document.title = data.title;
  const meta = (attribute, name, content) => {
    let element = document.head.querySelector(`meta[${attribute}="${name}"]`);
    if (!element) {
      element = document.createElement('meta');
      element.setAttribute(attribute, name);
      document.head.appendChild(element);
    }
    element.content = content;
  };

  meta('name', 'description', data.description);
  for (const [key, value] of Object.entries({
    title: data.title,
    description: data.description,
    url: data.canonical,
    image: data.image,
    type: 'website',
    site_name: siteName,
  })) {
    meta('property', `og:${key}`, value);
  }

  let canonical = document.head.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = data.canonical;

  let schema = document.head.querySelector('#structured-data');
  if (!schema) {
    schema = document.createElement('script');
    schema.id = 'structured-data';
    schema.type = 'application/ld+json';
    document.head.appendChild(schema);
  }
  schema.textContent = JSON.stringify(structuredData(pathname, search, origin));
}
