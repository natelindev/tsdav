import type { APIRoute, GetStaticPaths } from 'astro';
import { loadAllDocPages, renderStandaloneMarkdown } from '../lib/docsIndex';

export const getStaticPaths: GetStaticPaths = async () => {
  const pages = await loadAllDocPages();
  return pages.map((page) => ({
    params: { slug: page.slug },
    props: { page },
  }));
};

export const GET: APIRoute = ({ props }) => {
  const page = props.page;
  return new Response(renderStandaloneMarkdown(page), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
};
