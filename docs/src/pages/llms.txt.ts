import type { APIRoute } from 'astro';
import { type DocPage, loadAllDocPages } from '../lib/docsIndex';

const SECTION_ORDER: Array<{ label: string; match: (slug: string) => boolean }> = [
  {
    label: 'Overview & Guides',
    match: (slug) =>
      ['intro', 'client', 'cloud-providers', 'smart-calendar-sync', 'caldav/import-ical-feed', 'migration', 'contributing', 'llms'].includes(
        slug,
      ),
  },
  {
    label: 'CalDAV API',
    match: (slug) => slug.startsWith('caldav/') && slug !== 'caldav/import-ical-feed',
  },
  {
    label: 'CardDAV API',
    match: (slug) => slug.startsWith('carddav/'),
  },
  {
    label: 'WebDAV API',
    match: (slug) => slug.startsWith('webdav/'),
  },
  {
    label: 'Type Reference',
    match: (slug) => slug.startsWith('types/'),
  },
  {
    label: 'Helpers & Tools',
    match: (slug) => slug === 'helper' || slug.startsWith('helpers/'),
  },
];

export const GET: APIRoute = async () => {
  const pages = await loadAllDocPages();
  const used = new Set<string>();
  const lines: string[] = [
    '# tsdav Documentation',
    '',
    '> TypeScript WebDAV, CalDAV, and CardDAV client library for Node.js, browsers, Cloudflare Workers, Bun, Deno, and Electron. Supports Basic, Digest (RFC 7616), OAuth 2.0, Bearer, and Custom authentication.',
    '',
  ];

  const formatEntry = (page: DocPage) => {
    const desc = page.description ? `: ${page.description}` : '';
    return `- [${page.title}](/${page.slug}/) ([Markdown](/${page.slug}.md))${desc}`;
  };

  for (const section of SECTION_ORDER) {
    const matched = pages.filter((p) => !used.has(p.slug) && section.match(p.slug));
    if (matched.length === 0) continue;
    lines.push(`## ${section.label}`, '');
    for (const page of matched) {
      used.add(page.slug);
      lines.push(formatEntry(page));
    }
    lines.push('');
  }

  const remaining = pages.filter((p) => !used.has(p.slug));
  if (remaining.length > 0) {
    lines.push('## Other Documentation', '');
    for (const page of remaining) {
      lines.push(formatEntry(page));
    }
    lines.push('');
  }

  lines.push(
    '## Full Documentation',
    '',
    '- [/llms-full.txt](/llms-full.txt): Complete concatenated documentation in plain text',
    '',
  );

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
