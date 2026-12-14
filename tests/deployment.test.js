import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

test('the deployment command builds and validates production instead of serving development', () => {
  const pkg = JSON.parse(readFileSync('package.json'));
  const config = JSON.parse(readFileSync('vercel.json'));
  assert.equal(config.buildCommand, 'npm run check:deploy');
  assert.equal(
    pkg.scripts['check:deploy'],
    'npm test && npm run build && node scripts/audit-production.mjs',
  );
  assert.equal(config.installCommand, 'npm ci');
  assert.equal(config.outputDirectory, 'dist');
  assert.equal(config.cleanUrls, true);
  const apacheRules = readFileSync('public/.htaccess', 'utf8');
  assert.match(apacheRules, /REQUEST_FILENAME\}\.html -f/);
  assert.match(apacheRules, /RewriteRule \^ index\.html \[L\]/);
  assert.ok(
    apacheRules.indexOf('REQUEST_FILENAME}.html -f') <
      apacheRules.lastIndexOf('REQUEST_FILENAME} -d'),
    'route HTML must be checked before same-named directories such as /blog and /services',
  );
});
