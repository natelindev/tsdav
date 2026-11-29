import type { APIRoute } from 'astro';
import { loadAllDocPages, renderStandaloneMarkdown } from '../lib/docsIndex';

export const GET: APIRoute = async () => {
  const pages = (await loadAllDocPages()).filter((page) => page.slug !== 'llms');
  const sections = pages.map(
    (page) => `<!-- Route: /${page.slug}/ -->\n\n${renderStandaloneMarkdown(page)}`,
  );

  const fullText = [
    '# tsdav Documentation (Full Text for LLMs)',
    '',
    'TypeScript WebDAV, CalDAV & CardDAV Client Library.',
    '',
    '========================================',
    '',
    sections.join('\n----------------------------------------\n\n'),
  ].join('\n');

  return new Response(fullText, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
