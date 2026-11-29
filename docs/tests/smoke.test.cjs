const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');

const docsRoot = path.resolve(__dirname, '..');
const distRoot = path.join(docsRoot, 'dist');
const contentRoot = path.join(docsRoot, 'src', 'content', 'docs');

function walk(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(full));
    } else {
      results.push(full);
    }
  }
  return results;
}

function toPosix(relPath) {
  return relPath.split(path.sep).join('/');
}

function resolveDistFile(targetPath, fromHtmlFile) {
  const clean = targetPath.split('#')[0].split('?')[0];
  if (!clean) return fromHtmlFile;
  const resolved = clean.startsWith('/')
    ? path.join(distRoot, clean)
    : path.resolve(path.dirname(fromHtmlFile), clean);

  if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
    return resolved;
  }
  const indexHtml = path.join(resolved, 'index.html');
  if (fs.existsSync(indexHtml)) {
    return indexHtml;
  }
  if (fs.existsSync(`${resolved}.html`)) {
    return `${resolved}.html`;
  }
  return null;
}

function decodeHtmlEntities(str) {
  return str
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');
}

test('docs build output exists with expected core routes', () => {
  assert.ok(fs.existsSync(distRoot), 'docs/dist must exist (run docs build first)');
  for (const route of [
    'index.html',
    'intro/index.html',
    'client/index.html',
    'cloud-providers/index.html',
    'smart-calendar-sync/index.html',
    'helper/index.html',
    'llms/index.html',
    'llms.txt',
    'llms-full.txt',
    'sitemap-index.xml',
  ]) {
    assert.ok(fs.existsSync(path.join(distRoot, route)), `Missing built file: ${route}`);
  }
});

test('all internal links, anchors, and local src assets across built HTML pages resolve', () => {
  const htmlFiles = walk(distRoot).filter((f) => f.endsWith('.html'));
  assert.ok(htmlFiles.length >= 50, `Expected at least 50 built HTML pages, got ${htmlFiles.length}`);

  const htmlCache = new Map();
  const readHtml = (file) => {
    if (!htmlCache.has(file)) htmlCache.set(file, fs.readFileSync(file, 'utf8'));
    return htmlCache.get(file);
  };

  const brokenLinks = [];
  const brokenAnchors = [];
  const brokenAssets = [];

  for (const hf of htmlFiles) {
    const rel = toPosix(path.relative(distRoot, hf));
    const html = readHtml(hf);
    const hrefRe = /href="([^"]+)"/g;
    let match;
    while ((match = hrefRe.exec(html)) !== null) {
      const href = match[1];
      if (
        href.startsWith('http://') ||
        href.startsWith('https://') ||
        href.startsWith('mailto:') ||
        href.startsWith('javascript:')
      ) {
        continue;
      }

      const [pathname, hash] = href.split('#');
      const targetFile = resolveDistFile(pathname, hf);
      if (!targetFile) {
        brokenLinks.push({ page: rel, href });
        continue;
      }
      if (hash && targetFile.endsWith('.html')) {
        const targetHtml = readHtml(targetFile);
        const escapedHash = hash.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (!new RegExp(`id="${escapedHash}"`).test(targetHtml)) {
          brokenAnchors.push({ page: rel, href });
        }
      }
    }

    const srcRe = /\bsrc="([^"]+)"/g;
    while ((match = srcRe.exec(html)) !== null) {
      const src = match[1];
      if (
        src.startsWith('http://') ||
        src.startsWith('https://') ||
        src.startsWith('data:') ||
        src.startsWith('blob:')
      ) {
        continue;
      }
      if (!resolveDistFile(src, hf)) {
        brokenAssets.push({ page: rel, src });
      }
    }
  }

  assert.deepEqual(brokenLinks, [], `Broken internal links found:\n${JSON.stringify(brokenLinks, null, 2)}`);
  assert.deepEqual(brokenAnchors, [], `Broken internal anchors found:\n${JSON.stringify(brokenAnchors, null, 2)}`);
  assert.deepEqual(brokenAssets, [], `Broken local src assets found:\n${JSON.stringify(brokenAssets, null, 2)}`);
});

test('built HTML contains no duplicate <h1> elements or unparsed admonitions', () => {
  const htmlFiles = walk(distRoot).filter((f) => f.endsWith('.html'));
  const duplicateH1 = [];
  const rawAdmonitions = [];

  for (const hf of htmlFiles) {
    const rel = toPosix(path.relative(distRoot, hf));
    const html = fs.readFileSync(hf, 'utf8');
    const h1Count = (html.match(/<h1[\s>]/g) || []).length;
    if (h1Count > 1) {
      duplicateH1.push({ page: rel, h1Count });
    }
    if (/:::(info|warning|note|tip|caution|danger)\b/.test(html)) {
      rawAdmonitions.push(rel);
    }
  }

  assert.deepEqual(duplicateH1, [], `Duplicate <h1> elements:\n${JSON.stringify(duplicateH1, null, 2)}`);
  assert.deepEqual(rawAdmonitions, [], `Unparsed admonition syntax in:\n${JSON.stringify(rawAdmonitions, null, 2)}`);
});

test('every built page markdownUrl matches a built .md route, title, source doc, and llms.txt entry', () => {
  const htmlFiles = walk(distRoot).filter(
    (f) => path.basename(f) === 'index.html' && path.dirname(f) !== distRoot,
  );
  const llmsTxt = fs.readFileSync(path.join(distRoot, 'llms.txt'), 'utf8');
  const llmsFull = fs.readFileSync(path.join(distRoot, 'llms-full.txt'), 'utf8');

  const expectedSlugs = walk(contentRoot)
    .filter((f) => /\.(md|mdx)$/i.test(f))
    .map((f) =>
      toPosix(path.relative(contentRoot, f))
        .replace(/\.(md|mdx)$/i, '')
        .replace(/\/index$/i, '')
        .toLowerCase(),
    )
    .filter((slug) => slug !== 'index')
    .sort();

  const emittedSlugs = [];

  for (const hf of htmlFiles) {
    const rel = toPosix(path.relative(distRoot, hf));
    const html = fs.readFileSync(hf, 'utf8');
    assert.ok(!html.includes('markdown&quot;:'), `${rel} should not inline raw markdown prop`);

    const propsMatch = html.match(/props="([^"]*markdownUrl[^"]*)"/);
    assert.ok(propsMatch, `${rel} missing PageContextMenu markdownUrl prop`);
    const decoded = decodeHtmlEntities(propsMatch[1]);
    const urlMatch = decoded.match(/"markdownUrl":\[0,"([^"]+)"\]/);
    const titleMatch = decoded.match(/"title":\[0,"([^"]+)"\]/);
    assert.ok(urlMatch, `${rel} failed to parse markdownUrl from island props`);
    assert.ok(titleMatch, `${rel} failed to parse title from island props`);

    const mdUrl = urlMatch[1];
    const pageTitle = titleMatch[1];
    const expectedMdUrl = `/${toPosix(path.dirname(rel))}.md`;
    assert.equal(mdUrl, expectedMdUrl, `${rel} markdownUrl should match its own route`);
    const mdFile = path.join(distRoot, mdUrl.replace(/^\//, ''));
    assert.ok(fs.existsSync(mdFile), `${rel} points to missing markdown file ${mdUrl}`);

    const mdContent = fs.readFileSync(mdFile, 'utf8');
    assert.equal(
      mdContent.split(/\r?\n/, 1)[0],
      `# ${pageTitle}`,
      `${mdUrl} H1 should match page title "${pageTitle}"`,
    );

    const routePath = mdUrl.replace(/\.md$/, '/');
    assert.ok(llmsTxt.includes(`(${routePath})`), `/llms.txt missing route ${routePath}`);
    assert.ok(llmsTxt.includes(`(${mdUrl})`), `/llms.txt missing markdown route ${mdUrl}`);
    emittedSlugs.push(mdUrl.replace(/^\//, '').replace(/\.md$/, ''));
  }

  assert.deepEqual(emittedSlugs.sort(), expectedSlugs, 'Built page markdown routes should match doc sources');
  assert.ok(!llmsFull.includes('<Converter'), '/llms-full.txt should not contain raw <Converter JSX');
  assert.ok(!/^import\s+.*@astrojs\/starlight/m.test(llmsFull), '/llms-full.txt should not contain raw MDX imports');

  const migrationMd = fs.readFileSync(path.join(distRoot, 'migration.md'), 'utf8');
  assert.ok(migrationMd.includes('const v2Props ='), '/migration.md should preserve fenced v2 props example');
});

test('every built HTML table is wrapped in an accessible keyboard-scrollable .table-wrapper region', () => {
  const htmlFiles = walk(distRoot).filter((f) => f.endsWith('.html'));
  const invalidWrappers = [];

  for (const hf of htmlFiles) {
    const rel = toPosix(path.relative(distRoot, hf));
    const html = fs.readFileSync(hf, 'utf8');
    const tables = (html.match(/<table\b/g) || []).length;
    if (tables === 0) continue;

    const wrapperTags = [...html.matchAll(/<div\b([^>]*class="[^"]*\btable-wrapper\b[^"]*"[^>]*)>\s*<table\b/g)];
    if (wrapperTags.length !== tables) {
      invalidWrappers.push({ page: rel, tables, wrappers: wrapperTags.length });
      continue;
    }

    for (const [, attrs] of wrapperTags) {
      const hasTabindex = /\btabindex="0"/.test(attrs);
      const hasRole = /\brole="region"/.test(attrs);
      const hasLabel = /\baria-label="[^"]+"/.test(attrs);
      if (!hasTabindex || !hasRole || !hasLabel) {
        invalidWrappers.push({ page: rel, attrs: attrs.trim() });
      }
    }
  }

  assert.deepEqual(
    invalidWrappers,
    [],
    `Tables missing accessible .table-wrapper attributes:\n${JSON.stringify(invalidWrappers, null, 2)}`,
  );
});
