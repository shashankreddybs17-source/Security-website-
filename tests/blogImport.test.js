import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { blogPosts } from '../src/data/blogPosts.js';
import { pageMetadata, sitemapUrls } from '../src/data/siteMetadata.js';

test('all nine supplied blogs retain metadata, comparison tables, links and both WebP images', () => {
  assert.equal(blogPosts.length, 9);
  const report = JSON.parse(readFileSync('docs/blog-import-verification.json', 'utf8'));
  for (const post of blogPosts) {
    const verification = report.find((item) => item.slug === post.slug);
    assert.ok(
      verification.textExact && verification.hyperlinksExact && verification.imagesLossless,
    );
    assert.equal((post.contentHtml.match(/<a href=/g) || []).length, verification.hyperlinks);
    assert.equal((post.contentHtml.match(/<table>/g) || []).length, verification.tables);
    assert.ok(post.contentHtml.includes(post.internalImage));
    for (const path of [post.image, post.internalImage]) {
      const bytes = readFileSync('public' + path);
      assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
      assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    }
    const meta = pageMetadata(`/blog/${post.slug}`);
    assert.equal(meta.title, post.metaTitle);
    assert.equal(meta.description, post.metaDescription);
    assert.ok(sitemapUrls().includes(meta.canonical));
    assert.ok(!post.contentHtml.includes('Alt txt'));
  }
});
