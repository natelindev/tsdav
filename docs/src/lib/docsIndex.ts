import { getCollection } from 'astro:content';
import { cleanMdxToMarkdown } from './mdxCleaner';

export { cleanMdxToMarkdown };

export interface DocPage {
  slug: string;
  title: string;
  description: string;
  body: string;
}

export const normalizeDocSlug = (id: string): string =>
  id
    .replace(/\.(md|mdx)$/i, '')
    .replace(/(^\/+|\/+$)/g, '')
    .replace(/\/index$/i, '');

export async function loadAllDocPages(): Promise<DocPage[]> {
  const entries = await getCollection('docs');
  return entries
    .map((entry) => {
      const slug = normalizeDocSlug(entry.id);
      const rawBody = (entry.body ?? '').trim();
      const isMdx = entry.filePath?.toLowerCase().endsWith('.mdx') ?? false;
      return {
        slug,
        title: entry.data.title || slug,
        description: entry.data.description ?? '',
        body: isMdx ? cleanMdxToMarkdown(rawBody) : rawBody,
      };
    })
    .filter((page) => page.slug !== '' && page.slug !== 'index')
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

export function renderStandaloneMarkdown(page: DocPage): string {
  const header = [`# ${page.title}`];
  if (page.description) {
    header.push(`> ${page.description}`);
  }
  return `${header.join('\n\n')}\n\n${page.body}\n`;
}
